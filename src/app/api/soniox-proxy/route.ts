import crypto from "node:crypto";

import { upgradeWebSocket, type WebSocketData } from "@vercel/functions";
import { connection } from "next/server";
import WebSocket from "ws";

export const maxDuration = 300;

/**
 * WebSocket relay for Soniox real-time transcription (`stt-rt-v6`). The desktop
 * app never receives the provider key: it sends a short-lived HMAC session
 * token in the upgrade request, this route verifies and rate limits it, then
 * opens the upstream socket with `SONIOX_API_KEY` in the Authorization header.
 *
 * Frames are relayed untouched in both directions. The client sends the
 * session configuration as a JSON text frame followed by raw PCM16 audio as
 * binary frames; Soniox replies with JSON token responses as text frames.
 */
const SECRET =
  process.env.LICENSE_SIGNING_SECRET ??
  "lr_act_9f4c1e7b2a6d8053c1b7e9f24a8d6035";
const SONIOX_KEY = (process.env.SONIOX_API_KEY ?? "")
  // Dashboard edits can leave a trailing newline or other control character,
  // which Node refuses to put in the Authorization header.
  .replace(/[^\x21-\x7e]/g, "")
  .trim();
const SONIOX_URL =
  process.env.SONIOX_WS_URL ?? "wss://stt-rt.soniox.com/transcribe-websocket";

// The relay function lives for at most five minutes, so a long service opens
// a new session roughly every four and a half minutes. Allow a full two-hour
// service plus reconnects before throttling a single app launch.
const MAX_SESSIONS_PER_HOUR = 60;

type Usage = { count: number; resetAt: number };
const usage = new Map<string, Usage>();

function toBuffer(data: WebSocketData): Buffer {
  if (Buffer.isBuffer(data)) return data;
  if (Array.isArray(data)) return Buffer.concat(data);
  if (data instanceof ArrayBuffer) return Buffer.from(data);
  const view: unknown = data;
  if (ArrayBuffer.isView(view)) {
    return Buffer.from(view.buffer, view.byteOffset, view.byteLength);
  }
  return Buffer.from(String(data), "utf8");
}

function verifyToken(token: string) {
  try {
    const normalized = token.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      Buffer.from(normalized, "base64").toString("utf8"),
    ) as { w?: number; id?: string; s?: string };
    if (
      typeof payload.w !== "number" ||
      typeof payload.id !== "string" ||
      typeof payload.s !== "string"
    ) {
      return null;
    }

    const expected = crypto
      .createHmac("sha256", SECRET)
      .update(`asr|${payload.w}|${payload.id}`)
      .digest("hex");

    const given = Buffer.from(payload.s, "utf8");
    const wanted = Buffer.from(expected, "utf8");
    if (given.length !== wanted.length) return false;
    if (!crypto.timingSafeEqual(given, wanted)) return false;

    const window = Math.floor(Date.now() / 3_600_000);
    if (payload.w !== window && payload.w !== window - 1) return false;
    return payload.id;
  } catch {
    return null;
  }
}

function allowSession(key: string) {
  const now = Date.now();
  const entry = usage.get(key);
  if (!entry || entry.resetAt < now) {
    usage.set(key, { count: 1, resetAt: now + 3_600_000 });
    return true;
  }
  if (entry.count >= MAX_SESSIONS_PER_HOUR) return false;
  entry.count += 1;
  return true;
}

export async function GET(request: Request) {
  if (request.headers.get("upgrade")?.toLowerCase() !== "websocket") {
    return new Response("Expected a WebSocket upgrade request.", {
      status: 426,
      headers: { Connection: "Upgrade", Upgrade: "websocket" },
    });
  }

  await connection();

  if (!SONIOX_KEY) {
    return new Response("Transcription proxy is not configured.", {
      status: 503,
    });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  const sessionKey = verifyToken(token);
  if (!sessionKey) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!allowSession(sessionKey)) {
    return new Response("Rate limit exceeded", { status: 429 });
  }

  return upgradeWebSocket((ws) => {
    let upstream: WebSocket | null = null;
    let connecting = false;
    // The client sends the Soniox start request as soon as the relay accepts
    // the upgrade, which can precede the upstream socket opening. Buffer those
    // frames (text and binary, in order) instead of dropping the first audio.
    const pending: { data: Buffer; binary: boolean }[] = [];

    const closeBoth = (code: number, reason: string) => {
      try {
        ws.close(code, reason);
      } catch {
        // Already closed.
      }
      try {
        upstream?.close(code, reason);
      } catch {
        // Already closed.
      }
    };

    // Open upstream on the first client frame. Creating the socket eagerly in
    // the upgrade handler lets Vercel's runtime suspend it before it connects.
    const connectUpstream = () => {
      if (upstream || connecting) return;
      connecting = true;

      try {
        upstream = new WebSocket(SONIOX_URL, {
          headers: {
            Authorization: `Bearer ${SONIOX_KEY}`,
          },
          maxPayload: 8 * 1024 * 1024,
        });
      } catch (error) {
        console.error("soniox upstream construction failed", error);
        closeBoth(1011, "Upstream error");
        return;
      }

      const connectTimer = setTimeout(() => {
        console.error("soniox upstream connect timeout");
        closeBoth(1011, "Upstream connect timeout");
      }, 12_000);

      upstream.on("open", () => {
        clearTimeout(connectTimer);
        for (const frame of pending) {
          upstream?.send(frame.data, { binary: frame.binary });
        }
        pending.length = 0;
      });

      upstream.on("unexpected-response", (_request, response) => {
        clearTimeout(connectTimer);
        console.error("soniox upstream rejected", response.statusCode);
        closeBoth(1011, `Upstream HTTP ${response.statusCode}`);
      });

      upstream.on("message", (message, isBinary) => {
        try {
          // Soniox responses are JSON text; keep them text on the client hop
          // so the Python client parses them instead of ignoring binary.
          if (isBinary) {
            ws.send(toBuffer(message), { binary: true });
          } else {
            ws.send(toBuffer(message).toString("utf8"));
          }
        } catch {
          // Client went away.
        }
      });

      upstream.on("close", (code, reason) => {
        clearTimeout(connectTimer);
        try {
          // 1005/1006/1015 are reserved and must not be sent on the wire;
          // surface an abnormal provider close as 1011 instead.
          const safe =
            code >= 1000 &&
            code <= 1014 &&
            code !== 1004 &&
            code !== 1005 &&
            code !== 1006
              ? code
              : 1011;
          ws.close(safe, reason.toString());
        } catch {
          // Already closed.
        }
      });

      upstream.on("error", (error) => {
        clearTimeout(connectTimer);
        console.error("soniox upstream error", error.message);
        closeBoth(1011, "Upstream error");
      });
    };

    ws.on("message", (data: WebSocketData, isBinary: boolean) => {
      // Text frames carry the JSON start request; binary frames carry raw
      // PCM16 audio. Preserve both frame types on the upstream hop — Soniox
      // rejects audio sent as text and start requests sent as binary.
      const buffer = toBuffer(data);
      if (upstream && upstream.readyState === WebSocket.OPEN) {
        upstream.send(buffer, { binary: isBinary });
        return;
      }
      if (pending.length < 400) pending.push({ data: buffer, binary: isBinary });
      connectUpstream();
    });

    ws.on("close", () => {
      try {
        upstream?.close();
      } catch {
        // Already closed.
      }
    });

    ws.on("error", () => {
      try {
        upstream?.close();
      } catch {
        // Already closed.
      }
    });
  });
}
