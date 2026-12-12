"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Download, Lock, TriangleAlert } from "lucide-react";

import {
  CHURCH_MAC_DOWNLOAD,
  CHURCH_WINDOWS_DOWNLOAD,
} from "@/lib/downloads";

const CHURCH_PASSWORD = "ZoeIfako";

export function ChurchGate() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === CHURCH_PASSWORD) {
      setError("");
      setUnlocked(true);
      return;
    }
    setError("Incorrect password.");
  };

  return (
    <div className="w-full max-w-[480px]">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white/40 transition-colors hover:text-white/80"
      >
        <ArrowLeft className="size-3.5" />
        Back to Lite Room
      </Link>

      <div className="mt-6 flex items-center gap-2.5">
        <Image
          src="/lite-room-logo.png"
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 object-contain"
          priority
        />
        <div className="flex flex-col leading-none">
          <span className="text-[17px] font-semibold tracking-tight text-white">
            Lite Room
          </span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-white/35">
            Local Church
          </span>
        </div>
      </div>

      {!unlocked ? (
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
          <span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
            <Lock className="size-4 text-orange-300" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">
            Church Edition downloads
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-white/60">
            This build is permanently unlocked for your church and never asks
            for payment. Enter the access password shared with your team.
          </p>

          <form onSubmit={submit} className="mt-5">
            <label
              htmlFor="church-password"
              className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40"
            >
              Password
            </label>
            <input
              id="church-password"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError("");
              }}
              placeholder="Enter password"
              autoComplete="current-password"
              spellCheck={false}
              className="mt-2 h-10 w-full rounded-md border border-white/10 bg-[#07080f] px-3 text-[13px] text-white outline-none placeholder:text-white/25 focus:border-white/30"
            />

            {error ? (
              <p className="mt-2 flex items-center gap-1.5 text-[12px] font-medium text-red-400">
                <TriangleAlert className="size-3.5" />
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-md bg-white text-[13px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              Submit
            </button>
          </form>
        </div>
      ) : (
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-emerald-300">
            <Check className="size-4" />
            <span className="text-[12px] font-bold uppercase tracking-[0.16em]">
              Access granted
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
            Download the Church Edition
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-white/60">
            Install this build instead of the paid edition. It is permanently
            unlocked, has no subscription tab, and never shows the payment lock.
          </p>

          <div className="mt-5 space-y-2">
            <a
              href={CHURCH_MAC_DOWNLOAD}
              download="Lite Room Church Edition_1.1.0_universal.dmg"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-white text-[13px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              <Download className="size-4" />
              Download for macOS (.dmg)
            </a>
            <a
              href={CHURCH_WINDOWS_DOWNLOAD}
              download="Lite Room Church Edition_1.1.0_x64_en-US.msi"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-white/12 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <Download className="size-4" />
              Download for Windows (.msi)
            </a>
          </div>

          <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[12px] leading-relaxed text-white/50">
              macOS: open the .dmg and drag Lite Room Church Edition into
              Applications. Windows: run the .msi installer. Keep this page
              private; the password is shared only with church volunteers.
            </p>
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-[11px] leading-relaxed text-white/30">
        Lite Room Church Edition · Permanent access for your local church
      </p>
    </div>
  );
}
