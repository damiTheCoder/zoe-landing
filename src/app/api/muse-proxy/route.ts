import crypto from "node:crypto";

import { upgradeWebSocket, type WebSocketData } from "@vercel/functions";
import { connection } from "next/server";
import WebSocket from "ws";

export const maxDuration = 300;

/**
 * WebSocket relay for Meta Muse realtime ASR. The desktop app never receives
 * the Muse key: it sends a short-lived HMAC session token, this route verifies
 * it, rate limits the session and swaps in `MUSE_API_KEY` for the upstream.
 */
const SECRET =
  process.env.LICENSE_SIGNING_SECRET ??
  "lr_act_9f4c1e7b2a6d8053c1b7e9f24a8d6035";
const MUSE_KEY = process.env.MUSE_API_KEY ?? "";
const MUSE_URL = process.env.MUSE_WS_URL ?? "wss://api.meta.ai/v1/asr/realtime";
const MAX_SESSIONS_PER_HOUR = 8;

type Usage = { count: number; resetAt: number };
const usage = new Map<string, Usage>();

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
      .update(`muse|${payload.w}|${payload.id}`)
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

  if (!MUSE_KEY) {
    return new Response("Muse proxy is not configured.", { status: 503 });
  }

  const sessionId =
    new URL(request.url).searchParams.get("sessionId") ?? crypto.randomUUID();

  return upgradeWebSocket((ws) => {
    let upstream: WebSocket | null = null;
    let authorized = false;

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

    ws.on("message", (data: WebSocketData) => {
      if (!upstream) {
        const text =
          typeof data === "string"
            ? data
            : Buffer.from(data as ArrayBuffer).toString("utf8");

        let handshake: Record<string, unknown>;
        try {
          handshake = JSON.parse(text) as Record<string, unknown>;
        } catch {
          closeBoth(1008, "Invalid handshake");
          return;
        }

        const authorization = handshake.authorization as
          | { accessToken?: string }
          | undefined;
        const token = (authorization?.accessToken ?? "").replace(
          /^Bearer\s+/i,
          "",
        );

        const sessionKey = verifyToken(token);
        if (!sessionKey) {
          closeBoth(1008, "Unauthorized");
          return;
        }
        if (!allowSession(sessionKey)) {
          closeBoth(1013, "Rate limit exceeded");
          return;
        }
        authorized = true;

        const target = new URL(MUSE_URL);
        target.searchParams.set("sessionId", sessionId);

        upstream = new WebSocket(target.toString(), {
          maxPayload: 8 * 1024 * 1024,
        });

        upstream.on("open", () => {
          handshake.authorization = { accessToken: `Bearer ${MUSE_KEY}` };
          upstream?.send(JSON.stringify(handshake));
        });

        upstream.on("message", (message) => {
          try {
            ws.send(message);
          } catch {
            // Client went away.
          }
        });

        upstream.on("close", (code, reason) => {
          try {
            ws.close(code, reason.toString());
          } catch {
            // Already closed.
          }
        });

        upstream.on("error", () => closeBoth(1011, "Upstream error"));
        return;
      }

      if (authorized && upstream.readyState === WebSocket.OPEN) {
        upstream.send(data);
      }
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
