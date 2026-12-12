import { NextResponse } from "next/server";

import { createActivationToken } from "@/lib/activation";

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

  const activation = createActivationToken(email);
  return NextResponse.json({
    token: activation.token,
    email: activation.email,
    issuedAt: activation.issuedAt,
    expiresAt: activation.expiresAt,
  });
}
