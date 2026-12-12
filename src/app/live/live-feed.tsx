"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Download,
  LogOut,
  Radio,
  TriangleAlert,
  WifiOff,
} from "lucide-react";

import {
  getBrowserSupabase,
  isLiveConfigured,
} from "@/lib/supabase-browser";

type LiveMessage =
  | { type: "VERSE"; reference: string; text: string; translation?: string }
  | { type: "TRANSCRIPT"; text: string }
  | { type: "CLEAR" };

type Note = { id: number; time: string; text: string };
type Verse = { reference: string; text: string; translation?: string };

const ROOM_KEY = "literoom:live-room";
const ROOM_PATTERN = /^[A-Z0-9]{4}$/;

function noteKey(roomCode: string) {
  return `literoom:live-notes:${roomCode}`;
}

function roomChannelName(roomCode: string) {
  return `service-live-${roomCode}`;
}

function clockTime() {
  return new Date().toLocaleTimeString("en-NG", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function loadStoredNotes(roomCode: string): Note[] {
  try {
    const raw = localStorage.getItem(noteKey(roomCode));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Note[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (note) => typeof note?.text === "string" && typeof note?.id === "number",
    );
  } catch {
    return [];
  }
}

function readStoredRoom(): string | null {
  try {
    const saved = (localStorage.getItem(ROOM_KEY) ?? "").toUpperCase();
    return ROOM_PATTERN.test(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function LiveFeed() {
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [joinError, setJoinError] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [notesRoom, setNotesRoom] = useState<string | null>(null);
  const [verse, setVerse] = useState<Verse | null>(null);
  const [connected, setConnected] = useState(false);
  const [flash, setFlash] = useState(false);

  const flashTimer = useRef<number | null>(null);
  const notesEndRef = useRef<HTMLDivElement | null>(null);

  // Rejoin the last room automatically after a refresh.
  useEffect(() => {
    const saved = readStoredRoom();
    if (saved) setRoomCode(saved);
  }, []);

  // Load the saved notes for the room the user is entering.
  useEffect(() => {
    if (!roomCode) {
      setNotes([]);
      setNotesRoom(null);
      setVerse(null);
      return;
    }
    setNotes(loadStoredNotes(roomCode));
    setNotesRoom(roomCode);
    setVerse(null);
  }, [roomCode]);

  // Persist notes as they arrive, per room.
  useEffect(() => {
    if (!roomCode || notesRoom !== roomCode) return;
    try {
      localStorage.setItem(
        noteKey(roomCode),
        JSON.stringify(notes.slice(-400)),
      );
    } catch {
      // Private mode or storage full; notes stay in memory for this session.
    }
  }, [notes, roomCode, notesRoom]);

  useEffect(() => {
    notesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [notes.length]);

  // Subscribe only after a room is chosen.
  useEffect(() => {
    if (!roomCode) return;
    const client = getBrowserSupabase();
    if (!client) return;

    setConnected(false);
    const channel = client.channel(roomChannelName(roomCode), {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: "message" }, (event) => {
        const message = event.payload as LiveMessage;
        if (!message || typeof message !== "object") return;

        if (message.type === "VERSE") {
          setVerse({
            reference: message.reference,
            text: message.text,
            translation: message.translation,
          });
          setFlash(true);
          if (flashTimer.current !== null) {
            window.clearTimeout(flashTimer.current);
          }
          flashTimer.current = window.setTimeout(() => setFlash(false), 1200);
          return;
        }

        if (message.type === "TRANSCRIPT") {
          const text = String(message.text ?? "").trim();
          if (!text) return;
          setNotes((current) => [
            ...current.slice(-399),
            { id: Date.now() + Math.random(), time: clockTime(), text },
          ]);
          return;
        }

        if (message.type === "CLEAR") {
          setVerse(null);
          setNotes([]);
        }
      })
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => {
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
      void client.removeChannel(channel);
    };
  }, [roomCode]);

  const joinRoom = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      const code = codeInput.trim().toUpperCase();
      if (!ROOM_PATTERN.test(code)) {
        setJoinError("Enter the 4-character code shown on the screen.");
        return;
      }
      setJoinError("");
      try {
        localStorage.setItem(ROOM_KEY, code);
      } catch {
        // The room still works for this session.
      }
      setRoomCode(code);
      setCodeInput("");
    },
    [codeInput],
  );

  const leaveRoom = useCallback(() => {
    setRoomCode(null);
    setCodeInput("");
    setJoinError("");
    setConnected(false);
    setNotes([]);
    setNotesRoom(null);
    setVerse(null);
    try {
      localStorage.removeItem(ROOM_KEY);
    } catch {
      // Nothing else to clean up.
    }
  }, []);

  const downloadNotes = useCallback(() => {
    const header = `Lite Room — Live Service Notes\nRoom ${roomCode ?? "—"}\n${new Date().toLocaleString(
      "en-NG",
    )}\n\n`;
    const body =
      notes.length > 0
        ? notes.map((note) => `${note.time}  ${note.text}`).join("\n")
        : "No notes were captured.";
    const blob = new Blob([header, body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lite-room-notes-${roomCode ?? "service"}-${new Date()
      .toISOString()
      .slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [notes, roomCode]);

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[560px] flex-col px-4 pb-8 pt-5">
      <header className="flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/lite-room-logo.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
            priority
          />
          <span className="flex flex-col leading-none">
            <span className="text-[16px] font-semibold tracking-tight text-white">
              Lite Room
            </span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-white/35">
              Live Service
            </span>
          </span>
        </Link>

        {roomCode ? (
          <div className="flex items-center gap-2">
            <span
              className={
                connected
                  ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-300"
                  : "inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300"
              }
            >
              {connected ? (
                <Radio className="size-3" />
              ) : (
                <WifiOff className="size-3" />
              )}
              {connected ? "Live" : "Connecting"}
            </span>
            <button
              type="button"
              onClick={leaveRoom}
              title="Leave room"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/12 px-2 text-[10px] font-medium text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <LogOut className="size-3" />
              Leave
            </button>
          </div>
        ) : null}
      </header>

      {!roomCode ? (
        <div className="mt-10">
          <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-white">
            Welcome to Lite Room.
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-white/55">
            Enter the Room Code shown on the screen to follow the sermon notes
            and the verse being projected.
          </p>

          <form
            onSubmit={joinRoom}
            className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] p-5"
          >
            <label
              htmlFor="room-code"
              className="block text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40"
            >
              Room Code
            </label>
            <input
              id="room-code"
              value={codeInput}
              onChange={(event) => {
                setCodeInput(
                  event.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 4),
                );
                if (joinError) setJoinError("");
              }}
              placeholder="K7QM"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              inputMode="text"
              maxLength={4}
              className="mt-3 h-16 w-full rounded-lg border border-white/12 bg-[#07080f] text-center font-mono text-[30px] font-bold uppercase tracking-[0.5em] text-white outline-none placeholder:text-white/15 focus:border-emerald-400/50"
            />

            {joinError ? (
              <p className="mt-2 flex items-center justify-center gap-1.5 text-[12px] font-medium text-red-400">
                <TriangleAlert className="size-3.5" />
                {joinError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={codeInput.length !== 4}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-white text-[13px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Join
              <ArrowRight className="size-4" />
            </button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-white/30">
              The code is on the Main Output panel in Lite Room, next to the
              service.
            </p>
          </form>

          {!isLiveConfigured ? (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3 text-[12.5px] leading-relaxed text-amber-200/90">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              Live sync is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and
              NEXT_PUBLIC_SUPABASE_ANON_KEY to the landing project.
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-300/80">
              Room
            </span>
            <span className="font-mono text-[15px] font-bold tracking-[0.28em] text-emerald-200">
              {roomCode}
            </span>
          </div>

          {/* Current scripture ------------------------------------------ */}
          <section className="mt-4">
            <div
              className={
                flash
                  ? "rounded-2xl border border-amber-300/70 bg-amber-400/15 p-5 shadow-[0_0_60px_-10px_rgba(251,191,36,0.55)] transition-all duration-500"
                  : "rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-all duration-700"
              }
            >
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                <BookOpen className="size-3.5" />
                Current Scripture
              </div>

              {verse ? (
                <>
                  <div className="mt-2 flex flex-wrap items-baseline gap-2">
                    <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-white">
                      {verse.reference}
                    </h1>
                    {verse.translation ? (
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/50">
                        {verse.translation}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-3 text-[20px] leading-relaxed text-white/85 sm:text-[22px]">
                    {verse.text}
                  </p>
                </>
              ) : (
                <p className="mt-3 text-[15px] leading-relaxed text-white/35">
                  The verse being projected will appear here.
                </p>
              )}
            </div>
          </section>

          {/* Live notes ------------------------------------------------- */}
          <section className="mt-5 flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                Live Notes
              </h2>
              <button
                type="button"
                onClick={downloadNotes}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/12 px-2.5 text-[11px] font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <Download className="size-3.5" />
                Download Notes
              </button>
            </div>

            <div className="mt-2 max-h-[38vh] min-h-[140px] flex-1 overflow-y-auto rounded-2xl border border-white/10 bg-[#07080f] p-4">
              {notes.length === 0 ? (
                <p className="text-[13.5px] leading-relaxed text-white/30">
                  Sermon notes will appear here in real time as the speaker
                  talks.
                </p>
              ) : (
                <ol className="space-y-3">
                  {notes.map((note) => (
                    <li key={note.id} className="flex gap-3">
                      <span className="mt-0.5 shrink-0 font-mono text-[10px] text-white/30">
                        {note.time}
                      </span>
                      <p className="text-[14px] leading-relaxed text-white/80">
                        {note.text}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
              <div ref={notesEndRef} />
            </div>
          </section>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-white/25">
            Notes are saved on this device for this room. Download them before
            you leave.
          </p>
        </>
      )}
    </div>
  );
}
