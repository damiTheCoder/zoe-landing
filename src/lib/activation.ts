import crypto from "node:crypto";

/**
 * Shared signer for Lite Room activation tokens. The desktop app embeds the
 * same secret in `zoe-studio-lite/src-tauri/src/lib.rs`; change both together.
 * Set ACTIVATION_SECRET in Vercel to override the fallback in production.
 */
export const ACTIVATION_SECRET =
  process.env.ACTIVATION_SECRET ?? "lr_act_9f4c1e7b2a6d8053c1b7e9f24a8d6035";

export const ACTIVATION_DAYS = 30;

type ActivationToken = {
  token: string;
  email: string;
  issuedAt: string;
  expiresAt: string;
};

function activationHash(email: string, issuedAt: number, expiresAt: number) {
  return crypto
    .createHmac("sha256", ACTIVATION_SECRET)
    .update(`${email.trim().toLowerCase()}|${issuedAt}|${expiresAt}`)
    .digest("hex");
}

export function createActivationToken(
  email: string,
  nowMs: number = Date.now(),
): ActivationToken {
  const normalized = email.trim().toLowerCase();
  const issuedAt = Math.floor(nowMs / 1000);
  const expiresAt = issuedAt + ACTIVATION_DAYS * 24 * 60 * 60;
  const payload = {
    email: normalized,
    iat: issuedAt,
    exp: expiresAt,
    hash: activationHash(normalized, issuedAt, expiresAt),
  };

  return {
    token: Buffer.from(JSON.stringify(payload), "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, ""),
    email: normalized,
    issuedAt: new Date(issuedAt * 1000).toISOString(),
    expiresAt: new Date(expiresAt * 1000).toISOString(),
  };
}
