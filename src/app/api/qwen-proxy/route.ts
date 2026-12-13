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
const QWEN_URL =
  process.env.QWEN_WS_URL ??
  `wss://dashscope.aliyuncs.com/api-ws/v1/realtime?model=${QWEN_MODEL}`;

// The relay function lives for at most five minutes, so a long service opens
// a new session roughly every four and a half minutes. Allow a full two-hour
// service plus reconnects before throttling a single app launch.
const MAX_SESSIONS_PER_HOUR = 60;

type Usage = { count: number; resetAt: number };
const usage = new Map<string, Usage>();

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
    // The client sends session.update as soon as the relay accepts the
    // upgrade, which can precede the upstream socket opening. Buffer those
    // frames instead of dropping the first few hundred milliseconds of audio.
    const pending: WebSocketData[] = [];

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

    upstream = new WebSocket(upstreamUrl(), {
      headers: {
        Authorization: `Bearer ${QWEN_KEY}`,
        "OpenAI-Beta": "realtime=v1",
      },
      maxPayload: 8 * 1024 * 1024,
    });

    upstream.on("open", () => {
      for (const frame of pending) {
        upstream?.send(frame);
      }
      pending.length = 0;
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

    ws.on("message", (data: WebSocketData) => {
      if (upstream && upstream.readyState === WebSocket.OPEN) {
        upstream.send(data);
        return;
      }
      if (pending.length < 400) pending.push(data);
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
