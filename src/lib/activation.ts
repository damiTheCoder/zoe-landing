import crypto from "node:crypto";

/**
 * Signer for Lite Room credit tokens. Set LICENSE_SIGNING_SECRET in Vercel
 * (and as a GitHub Actions secret so release builds embed the same value).
 * The fallback keeps local development working.
 */
export const LICENSE_SIGNING_SECRET =
  process.env.LICENSE_SIGNING_SECRET ??
  "lr_act_9f4c1e7b2a6d8053c1b7e9f24a8d6035";

/** ₦750 per hour, charged in kobo by Paystack. */
export const PRICE_PER_HOUR_NAIRA = 750;
export const PRICE_PER_HOUR_KOBO = PRICE_PER_HOUR_NAIRA * 100;

export type ActivationToken = {
  token: string;
  email: string;
  hours: number;
  issuedAt: string;
};

function signature(email: string, hours: number, issuedAt: number) {
  return crypto
    .createHmac("sha256", LICENSE_SIGNING_SECRET)
    .update(`${email.trim().toLowerCase()}|${hours}|${issuedAt}`)
    .digest("hex");
}

export function createActivationToken(
  email: string,
  hours: number,
  nowMs: number = Date.now(),
): ActivationToken {
  const normalized = email.trim().toLowerCase();
  const safeHours = Math.max(1, Math.floor(hours));
  const issuedAt = Math.floor(nowMs / 1000);
  const payload = {
    email: normalized,
    hours: safeHours,
    iat: issuedAt,
    sig: signature(normalized, safeHours, issuedAt),
  };

  return {
    token: Buffer.from(JSON.stringify(payload), "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, ""),
    email: normalized,
    hours: safeHours,
    issuedAt: new Date(issuedAt * 1000).toISOString(),
  };
}
