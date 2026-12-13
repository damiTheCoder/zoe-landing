import crypto from "node:crypto";

import { upgradeWebSocket, type WebSocketData } from "@vercel/functions";
import { connection } from "next/server";
import WebSocket from "ws";

export const maxDuration = 300;

/**
 * WebSocket relay for Qwen3-ASR-Flash-Realtime. The desktop app never receives
 * the provider key: it sends a short-lived HMAC session token in the upgrade
 * request, this route verifies and rate limits it, then opens the upstream
 * socket with `QWEN_API_KEY` in the Authorization header.
 */
const SECRET =
  process.env.LICENSE_SIGNING_SECRET ??
  "lr_act_9f4c1e7b2a6d8053c1b7e9f24a8d6035";
const QWEN_KEY = process.env.QWEN_API_KEY ?? "";
const QWEN_MODEL = "qwen3-asr-flash-realtime";
const QWEN_WORKSPACE_ID = process.env.QWEN_WORKSPACE_ID ?? "";
// Beijing requires the workspace in the host. Without it, fall back to the
// China (Beijing) generic endpoint.
const DEFAULT_QWEN_URL = QWEN_WORKSPACE_ID
  ? `wss://${QWEN_WORKSPACE_ID}.cn-beijing.maas.aliyuncs.com/api-ws/v1/realtime`
  : "wss://dashscope.aliyuncs.com/api-ws/v1/realtime";
const QWEN_URL =
  process.env.QWEN_WS_URL ?? `${DEFAULT_QWEN_URL}?model=${QWEN_MODEL}`;

// The relay function lives for at most five minutes, so a long service opens
// a new session roughly every four and a half minutes. Allow a full two-hour
// service plus reconnects before throttling a single app launch.
const MAX_SESSIONS_PER_HOUR = 60;

type Usage = { count: number; resetAt: number };
const usage = new Map<string, Usage>();

function asText(data: WebSocketData): string {
  if (typeof data === "string") return data;
  if (Buffer.isBuffer(data)) return data.toString("utf8");
  if (data instanceof ArrayBuffer) return Buffer.from(data).toString("utf8");
  if (Array.isArray(data)) return Buffer.concat(data).toString("utf8");
  return String(data);
}

function upstreamUrl() {
  if (QWEN_URL.includes("model=")) return QWEN_URL;
  const separator = QWEN_URL.includes("?") ? "&" : "?";
  return `${QWEN_URL}${separator}model=${QWEN_MODEL}`;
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

  if (!QWEN_KEY) {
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
    // The client sends session.update as soon as the relay accepts the
    // upgrade, which can precede the upstream socket opening. Buffer those
    // frames instead of dropping the first few hundred milliseconds of audio.
    const pending: string[] = [];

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
        upstream = new WebSocket(upstreamUrl(), {
        headers: {
          Authorization: `Bearer ${QWEN_KEY}`,
          "OpenAI-Beta": "realtime=v1",
        },
          maxPayload: 8 * 1024 * 1024,
        });
      } catch (error) {
        console.error("qwen upstream construction failed", error);
        closeBoth(1011, "Upstream error");
        return;
      }

      const connectTimer = setTimeout(() => {
        console.error("qwen upstream connect timeout");
        closeBoth(1011, "Upstream connect timeout");
      }, 12_000);

      upstream.on("open", () => {
        clearTimeout(connectTimer);
        for (const frame of pending) {
          upstream?.send(frame);
        }
        pending.length = 0;
      });

      upstream.on("unexpected-response", (_request, response) => {
        clearTimeout(connectTimer);
        console.error("qwen upstream rejected", response.statusCode);
        closeBoth(1011, `Upstream HTTP ${response.statusCode}`);
      });

      upstream.on("message", (message, isBinary) => {
        try {
          // Provider events are JSON text; keep them text on the client hop so
          // the Python client parses them instead of ignoring binary frames.
          ws.send(isBinary ? message : message.toString());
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
            code >= 1000 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006
              ? code
              : 1011;
          ws.close(safe, reason.toString());
        } catch {
          // Already closed.
        }
      });

      upstream.on("error", (error) => {
        clearTimeout(connectTimer);
        console.error("qwen upstream error", error.message);
        closeBoth(1011, "Upstream error");
      });
    };

    ws.on("message", (data: WebSocketData) => {
      // Every client frame is JSON text (session.update, audio append,
      // session.finish). Vercel hands it to us as a Buffer, so decode it before
      // forwarding or DashScope closes the socket on a binary frame.
      const text = asText(data);
      if (upstream && upstream.readyState === WebSocket.OPEN) {
        upstream.send(text);
        return;
      }
      if (pending.length < 400) pending.push(text);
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
