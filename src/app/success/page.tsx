"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Copy, Download, Loader2, TriangleAlert } from "lucide-react";

type TokenResult = {
  token: string;
  email: string;
  expiresAt: string;
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }, [value]);

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-9 items-center gap-2 rounded-md bg-white px-3 text-[13px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy code"}
    </button>
  );
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref") ?? "";
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    reference ? "loading" : "error",
  );
  const [result, setResult] = useState<TokenResult | null>(null);
  const [error, setError] = useState(
    reference
      ? ""
      : "This page needs the Paystack reference from your payment. Return to the checkout and complete a payment first.",
  );

  useEffect(() => {
    if (!reference) return;
    let cancelled = false;

    const load = async () => {
      setStatus("loading");
      try {
        const response = await fetch("/api/paystack-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference }),
        });
        const payload = (await response.json()) as Partial<TokenResult> & {
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok || !payload.token) {
          setError(payload.error ?? "Could not generate your activation code.");
          setStatus("error");
          return;
        }
        setResult({
          token: payload.token,
          email: payload.email ?? "",
          expiresAt: payload.expiresAt ?? "",
        });
        setStatus("ready");
      } catch {
        if (cancelled) return;
        setError("Could not reach the server. Please refresh this page.");
        setStatus("error");
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [reference]);

  return (
    <div className="w-full max-w-[560px]">
      <div className="flex items-center justify-center gap-2.5">
        <Image
          src="/lite-room-logo.png"
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 rounded-lg object-cover ring-1 ring-white/10"
          priority
        />
        <span className="text-[17px] font-semibold tracking-tight text-white">
          Lite Room
        </span>
      </div>

      {status === "loading" ? (
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <Loader2 className="size-6 animate-spin text-white/60" />
          <p className="text-sm text-white/60">
            Verifying your payment with Paystack…
          </p>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="mt-8 rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-5 text-center">
          <TriangleAlert className="mx-auto size-7 text-red-400" />
          <h1 className="mt-3 text-xl font-semibold text-white">
            We couldn&apos;t confirm this payment
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-white/60">
            {error}
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-9 items-center rounded-md bg-white px-4 text-[13px] font-semibold text-zinc-950 hover:bg-zinc-200"
          >
            Back to Lite Room
          </Link>
        </div>
      ) : null}

      {status === "ready" && result ? (
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-emerald-300">
            <Check className="size-4" />
            <span className="text-[12px] font-bold uppercase tracking-[0.16em]">
              Payment confirmed
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
            Your activation code is ready
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-white/60">
            Paid by <span className="text-white/85">{result.email}</span>. This
            code unlocks 30 days of Lite Room AI and expires on{" "}
            <span className="text-white/85">{formatDate(result.expiresAt)}</span>.
          </p>

          <label className="mt-5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
            Activation code
          </label>
          <div className="mt-2 rounded-lg border border-white/10 bg-[#07080f] p-3">
            <p className="max-h-32 overflow-y-auto break-all font-mono text-[11px] leading-relaxed text-white/70">
              {result.token}
            </p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[11px] text-white/35">
                1 code · 30 days
              </span>
              <CopyButton value={result.token} />
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[12.5px] leading-relaxed text-white/60">
              Paste this activation code along with your email into Lite Room to
              unlock 30 days of access. Open{" "}
              <span className="text-white/85">Settings → Subscription</span> in
              the app and use <span className="text-white/85">{result.email}</span>.
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link
              href="/#downloads"
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-white text-[13px] font-semibold text-zinc-950 hover:bg-zinc-200"
            >
              <Download className="size-4" />
              Open Lite Room
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-white/12 text-[13px] font-medium text-white/70 hover:bg-white/[0.05] hover:text-white"
            >
              Back to site
            </Link>
          </div>
        </div>
      ) : null}

      <p className="mt-6 text-center text-[11px] leading-relaxed text-white/30">
        Keep this code private. It only works with the email address above.
      </p>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05060a] px-4 py-16">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#2f4bff]/15 blur-[120px]" />
      <div className="relative flex w-full justify-center">
        <Suspense
          fallback={
            <div className="flex flex-col items-center gap-3 text-white/50">
              <Loader2 className="size-6 animate-spin" />
              <span className="text-sm">Loading your payment…</span>
            </div>
          }
        >
          <SuccessContent />
        </Suspense>
      </div>
    </main>
  );
}
