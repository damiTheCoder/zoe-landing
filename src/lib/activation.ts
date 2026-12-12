import crypto from "node:crypto";

/**
 * Signer for Lite Room activation tokens. Set LICENSE_SIGNING_SECRET in Vercel
 * (and as a GitHub Actions secret so release builds embed the same value).
 * The fallback keeps local development working.
 */
export const LICENSE_SIGNING_SECRET =
  process.env.LICENSE_SIGNING_SECRET ??
  "lr_act_9f4c1e7b2a6d8053c1b7e9f24a8d6035";

export const ACTIVATION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

type ActivationToken = {
  token: string;
  email: string;
  issuedAt: string;
  expiresAt: string;
};

function signature(email: string, expiresAtMs: number) {
  return crypto
    .createHmac("sha256", LICENSE_SIGNING_SECRET)
    .update(`${email.trim().toLowerCase()}|${expiresAtMs}`)
    .digest("hex");
}

export function createActivationToken(
  email: string,
  nowMs: number = Date.now(),
): ActivationToken {
  const normalized = email.trim().toLowerCase();
  const expiresAtMs = nowMs + ACTIVATION_DAYS * DAY_MS;
  const payload = {
    email: normalized,
    expires_at: expiresAtMs,
    sig: signature(normalized, expiresAtMs),
  };

  return {
    token: Buffer.from(JSON.stringify(payload), "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, ""),
    email: normalized,
    issuedAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(expiresAtMs).toISOString(),
  };
}
