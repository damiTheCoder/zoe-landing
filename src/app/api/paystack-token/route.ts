import { NextResponse } from "next/server";

import {
  createActivationToken,
  PRICE_PER_HOUR_KOBO,
} from "@/lib/activation";

type PaystackVerifyResponse = {
  status?: boolean;
  message?: string;
  data?: {
    status?: string;
    reference?: string;
    amount?: number;
    currency?: string;
    customer?: { email?: string };
  };
};

export async function POST(request: Request) {
  let reference = "";

  try {
    const body = (await request.json()) as { reference?: string };
    reference = String(body.reference ?? "").trim();
  } catch {
    return NextResponse.json(
      { error: "Send a JSON body with a Paystack reference." },
      { status: 400 },
    );
  }

  if (!reference) {
    return NextResponse.json(
      { error: "Missing Paystack reference." },
      { status: 400 },
    );
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      {
        error:
          "Payments are not configured yet. Add PAYSTACK_SECRET_KEY to the hosting environment.",
      },
      { status: 503 },
    );
  }

  let verification: PaystackVerifyResponse;
  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );
    verification = (await response.json()) as PaystackVerifyResponse;

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            verification.message ??
            "Paystack could not verify this reference.",
        },
        { status: 502 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Could not reach Paystack. Please try again." },
      { status: 502 },
    );
  }

  const email = verification.data?.customer?.email?.trim();
  if (
    !verification.status ||
    verification.data?.status !== "success" ||
    !email
  ) {
    return NextResponse.json(
      {
        error:
          "This payment is not successful yet. If you just paid, wait a moment and refresh this page.",
      },
      { status: 402 },
    );
  }

  const amount = Number(verification.data?.amount ?? 0);

  // Paystack allows a free-form amount, so a smaller-than-price payment would
  // otherwise still mint a full hour. Require at least one hour's worth.
  if (!Number.isFinite(amount) || amount < PRICE_PER_HOUR_KOBO) {
    return NextResponse.json(
      {
        error: `The minimum purchase is ₦${PRICE_PER_HOUR_KOBO / 100} for one hour of AI credits.`,
      },
      { status: 400 },
    );
  }

  const hours = Math.max(1, Math.round(amount / PRICE_PER_HOUR_KOBO));
  const activation = createActivationToken(email, hours);

  return NextResponse.json({
    token: activation.token,
    email: activation.email,
    hours: activation.hours,
    issuedAt: activation.issuedAt,
  });
}
