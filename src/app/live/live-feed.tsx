"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Download,
  LogOut,
  Settings,
  TriangleAlert,
  X,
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
type VerseItem = {
  id: number;
  reference: string;
  text: string;
  translation?: string;
  time: string;
};

type Tab = "live" | "verses";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const ROOM_KEY = "literoom:live-room";
const ROOM_PATTERN = /^[A-Z0-9]{4}$/;

function noteKey(roomCode: string) {
  return `literoom:live-notes:${roomCode}`;
}

function verseKey(roomCode: string) {
  return `literoom:live-verses:${roomCode}`;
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

function loadStored<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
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

function Waveform() {
  return (
    <div className="flex h-16 items-center justify-center gap-[3px]" aria-hidden>
      {Array.from({ length: 40 }).map((_, index) => {
        const envelope = Math.sin((Math.PI * (index + 1)) / 41) ** 0.8;
        return (
          <span
            key={index}
            className="w-[3px] rounded-full bg-[linear-gradient(180deg,#d1d5db_0%,#9ca3af_60%,#6b7280_100%)]"
            style={{
              height: `${6 + envelope * 46}px`,
              transformOrigin: "center",
              animation: `live-wave ${0.9 + (index % 5) * 0.12}s ease-in-out ${
                (index % 7) * 0.06
              }s infinite`,
            }}
          />
        );
      })}
    </div>
  );
}

function VerseText({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 3) return <>{text}</>;
  const head = words.slice(0, -2).join(" ");
  const tail = words.slice(-2).join(" ");
  return (
    <>
      {head} <span className="text-[#2F4BFF]">{tail}</span>
    </>
  );
}

export function LiveFeed() {
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [joinError, setJoinError] = useState("");
  const [tab, setTab] = useState<Tab>("live");
  const [notes, setNotes] = useState<Note[]>([]);
  const [verses, setVerses] = useState<VerseItem[]>([]);
  const [current, setCurrent] = useState<VerseItem | null>(null);
  const [connected, setConnected] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [loadedRoom, setLoadedRoom] = useState<string | null>(null);
  const [dateLabel, setDateLabel] = useState("");
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);

  const notesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linkedRoom = (params.get("room") ?? "").toUpperCase();
    if (ROOM_PATTERN.test(linkedRoom)) {
      setRoomCode(linkedRoom);
      try {
        localStorage.setItem(ROOM_KEY, linkedRoom);
      } catch {
        // The room still works for this session.
      }
    } else {
      const saved = readStoredRoom();
      if (saved) setRoomCode(saved);
    }
    if (params.get("tab") === "verses") setTab("verses");
    setDateLabel(
      `${new Date().toLocaleDateString("en-NG", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })} · ${clockTime()}`,
    );
  }, []);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
      setShowInstall(true);
    };
    const onInstalled = () => {
      setShowInstall(false);
      setInstallEvent(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const dismissed = localStorage.getItem("literoom:ios-install-dismissed");
    if (isIos && !dismissed) setShowIosHint(true);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const installApp = useCallback(async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setShowInstall(false);
    setInstallEvent(null);
  }, [installEvent]);

  useEffect(() => {
    if (!roomCode) {
      setNotes([]);
      setVerses([]);
      setCurrent(null);
      setLoadedRoom(null);
      return;
    }
    setNotes(loadStored<Note>(noteKey(roomCode)));
    setVerses(loadStored<VerseItem>(verseKey(roomCode)));
    setCurrent(null);
    setLoadedRoom(roomCode);
  }, [roomCode]);

  useEffect(() => {
    if (!roomCode || loadedRoom !== roomCode) return;
    try {
      localStorage.setItem(noteKey(roomCode), JSON.stringify(notes.slice(-300)));
      localStorage.setItem(
        verseKey(roomCode),
        JSON.stringify(verses.slice(-60)),
      );
    } catch {
      // Storage can be unavailable; the session still works.
    }
  }, [notes, verses, roomCode, loadedRoom]);

  useEffect(() => {
    notesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [notes.length, tab]);

  useEffect(() => {
    if (!roomCode) return;
    if (new URLSearchParams(window.location.search).has("offline")) return;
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
          const item: VerseItem = {
            id: Date.now() + Math.random(),
            reference: message.reference,
            text: message.text,
            translation: message.translation,
            time: clockTime(),
          };
          setCurrent(item);
          setVerses((list) => {
            const last = list[list.length - 1];
            if (
              last &&
              last.reference === item.reference &&
              last.text === item.text
            ) {
              return list;
            }
            return [...list.slice(-59), item];
          });
          setTab("live");
          return;
        }

        if (message.type === "TRANSCRIPT") {
          const text = String(message.text ?? "").trim();
          if (!text) return;
          setNotes((list) => [
            ...list.slice(-299),
            { id: Date.now() + Math.random(), time: clockTime(), text },
          ]);
          return;
        }

        if (message.type === "CLEAR") {
          setCurrent(null);
          setNotes([]);
          setVerses([]);
        }
      })
      .subscribe((status) => setConnected(status === "SUBSCRIBED"));

    return () => {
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
      setTab("live");
    },
    [codeInput],
  );

  const leaveRoom = useCallback(() => {
    setRoomCode(null);
    setCodeInput("");
    setJoinError("");
    setConnected(false);
    setNotes([]);
    setVerses([]);
    setCurrent(null);
    setShowSettings(false);
    setTab("live");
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
    link.download = `lite-room-notes-${roomCode ?? "service"}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [notes, roomCode]);


  if (!roomCode) {
    return (
      <div className="min-h-screen bg-[#F6F7FB] text-[#0B1020]">
        <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col px-5 pb-10 pt-8">
          <div className="flex items-center gap-2.5">
            <Image
              src="/lite-room-mark.png"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
            <span className="text-[19px] font-semibold tracking-[-0.02em]">
              Lite Room
            </span>
          </div>

          <h1 className="mt-12 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em]">
            Welcome to
            <br />
            Lite Room.
          </h1>
          <p className="mt-3 max-w-[340px] text-[14.5px] leading-relaxed text-[#5B6478]">
            Enter the Room Code shown on the screen to follow the sermon notes
            and the verse being projected.
          </p>

          <form
            onSubmit={joinRoom}
            className="mt-8 rounded-3xl bg-white p-6"
          >
            <label
              htmlFor="room-code"
              className="block text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7C8598]"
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
              maxLength={4}
              className="mt-3 h-16 w-full rounded-2xl bg-[#F1F4FB] text-center font-mono text-[30px] font-bold uppercase tracking-[0.5em] text-[#0B1020] outline-none placeholder:text-[#C3CAD8] focus:ring-2 focus:ring-[#2F4BFF]/30"
            />

            {joinError ? (
              <p className="mt-2 flex items-center justify-center gap-1.5 text-[12px] font-medium text-red-500">
                <TriangleAlert className="size-3.5" />
                {joinError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={codeInput.length !== 4}
              className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#2F4BFF] text-[14px] font-semibold text-white transition-colors hover:bg-[#2540e0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Join
              <ArrowRight className="size-4" />
            </button>

            <p className="mt-3 text-center text-[11.5px] leading-relaxed text-[#8A93A6]">
              The code is on the Main Output panel in Lite Room.
            </p>
          </form>

          {!isLiveConfigured ? (
            <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[#FFF7E6] p-3 text-[12.5px] leading-relaxed text-[#8A5A00]">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              Live sync is not configured. Add the Supabase keys to the landing
              project.
            </div>
          ) : null}
        </div>
      </div>
    );
  }


  const toggleTab = useCallback(() => {
    setTab((current) => (current === "live" ? "verses" : "live"));
    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return;
      const context = new Ctor();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 720;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.12,
        context.currentTime + 0.012,
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        context.currentTime + 0.14,
      );
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.16);
      window.setTimeout(() => void context.close(), 400);
    } catch {
      // Audio is optional.
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#0B1020]">
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col px-5 pb-36 pt-6">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Image
              src="/lite-room-mark.png"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
            <span className="text-[18px] font-semibold tracking-[-0.02em]">
              Lite Room
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowSettings((value) => !value)}
            aria-label="Room settings"
            className="flex size-9 items-center justify-center rounded-full text-[#5B6478] transition-colors hover:bg-white hover:text-[#0B1020]"
          >
            <Settings className="size-5" />
          </button>
        </header>

        <div className="mt-4 flex items-center gap-2.5 text-[11.5px] font-medium text-[#5B6478]">
          <span
            className={
              connected
                ? "inline-flex items-center gap-1.5 rounded-full bg-[#E9EFFF] px-2.5 py-1 text-[11px] font-semibold text-[#2F4BFF]"
                : "inline-flex items-center gap-1.5 rounded-full bg-[#FFF1E0] px-2.5 py-1 text-[11px] font-semibold text-[#A05A00]"
            }
          >
            <span
              className={
                connected
                  ? "size-1.5 rounded-full bg-[#2F4BFF]"
                  : "size-1.5 rounded-full bg-[#D97706]"
              }
            />
            {connected ? "Live" : "Connecting"}
          </span>
          <span className="text-[#C3CAD8]">|</span>
          <span>{dateLabel}</span>
        </div>

        {showInstall ? (
          <div className="mt-4 flex items-start justify-between gap-3 rounded-2xl bg-[#E9EFFF] p-3">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#2F4BFF]">
                Install this app to your Home Screen
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#4A5878]">
                Keep the notes and verses one tap away.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={installApp}
                className="h-8 rounded-lg bg-[#2F4BFF] px-3 text-[11px] font-semibold text-white"
              >
                Install
              </button>
              <button
                type="button"
                onClick={() => setShowInstall(false)}
                aria-label="Dismiss install prompt"
                className="flex size-8 items-center justify-center rounded-lg text-[#7C8598]"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        ) : null}

        {showIosHint ? (
          <div className="mt-4 flex items-start justify-between gap-3 rounded-2xl bg-[#E9EFFF] p-3">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#2F4BFF]">
                Install this app to your Home Screen
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#4A5878]">
                In Safari, tap Share then “Add to Home Screen”.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowIosHint(false);
                try {
                  localStorage.setItem("literoom:ios-install-dismissed", "1");
                } catch {
                  // Ignore storage failures.
                }
              }}
              aria-label="Dismiss install hint"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#7C8598]"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}

        {showSettings ? (
          <div className="mt-4 rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A93A6]">
                Room
              </span>
              <span className="font-mono text-[18px] font-bold tracking-[0.28em] text-[#0B1020]">
                {roomCode}
              </span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={downloadNotes}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F1F4FB] text-[12px] font-medium text-[#33405C]"
              >
                <Download className="size-3.5" />
                Download notes
              </button>
              <button
                type="button"
                onClick={leaveRoom}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FDECEC] text-[12px] font-medium text-[#C02626]"
              >
                <LogOut className="size-3.5" />
                Leave room
              </button>
            </div>
          </div>
        ) : null}

        {tab === "live" ? (
          <div className="flex flex-1 flex-col">
            <div className="mt-6">
              <Waveform />
            </div>

            <div className="mt-2 flex flex-1 flex-col items-center text-center">
              {current ? (
                <>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2F4BFF]">
                    {current.reference}
                    {current.translation ? ` · ${current.translation}` : ""}
                  </span>
                  <p className="mt-4 text-[25px] font-normal leading-[1.5] tracking-[-0.015em] text-[#1D2433]">
                    <VerseText text={current.text} />
                  </p>
                </>
              ) : (
                <p className="mt-8 max-w-[300px] text-[16px] leading-relaxed text-[#8A93A6]">
                  The verse being projected will appear here.
                </p>
              )}
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A93A6]">
                  Live transcription
                </h2>
                <span className="text-[10.5px] text-[#A6Aec0]">
                  {notes.length === 0 ? "Waiting" : `${notes.length} lines`}
                </span>
              </div>
              <div className="mt-2 max-h-[26vh] overflow-y-auto rounded-2xl bg-white p-4">
                {notes.length === 0 ? (
                  <p className="text-[13px] leading-relaxed text-[#A6Aec0]">
                    The pastor&apos;s words will show up here as they speak.
                  </p>
                ) : (
                  <ol className="space-y-2.5">
                    {notes.map((note) => (
                      <li key={note.id} className="flex gap-2.5">
                        <span className="mt-0.5 shrink-0 font-mono text-[10px] text-[#A6Aec0]">
                          {note.time}
                        </span>
                        <p className="text-[13.5px] leading-relaxed text-[#33405C]">
                          {note.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
                <div ref={notesEndRef} />
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex-1">
            <h1 className="text-[28px] font-semibold tracking-[-0.03em]">
              Scripture Verses
            </h1>
            <p className="mt-1 text-[13.5px] text-[#7C8598]">
              Verses detected from the sermon
            </p>

            <div className="mt-6 space-y-6">
              {verses.length === 0 ? (
                <p className="rounded-2xl bg-white p-5 text-[13.5px] leading-relaxed text-[#A6Aec0]">
                  Detected verses will collect here during the service.
                </p>
              ) : (
                [...verses].reverse().map((verse) => (
                  <article key={verse.id} className="flex gap-3">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#E9EFFF]">
                      <BookOpen className="size-4 text-[#2F4BFF]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="text-[16px] font-semibold tracking-[-0.01em]">
                          {verse.reference}
                        </h2>
                        <span className="shrink-0 rounded-full bg-[#EEF1F7] px-2 py-0.5 text-[10.5px] font-medium text-[#7C8598]">
                          {verse.time}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-3 text-[13.5px] leading-relaxed text-[#4A5468]">
                        {verse.text}
                      </p>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={downloadNotes}
          className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-white text-[13px] font-semibold text-[#2F4BFF]"
        >
          <Download className="size-4" />
          Download Notes (.txt)
        </button>

        <button
          type="button"
          onClick={toggleTab}
          aria-label={
            tab === "live" ? "Switch to Scripture Verses" : "Switch to Live"
          }
          title={tab === "live" ? "Show verses" : "Show live"}
          className={
            tab === "live"
              ? "fixed bottom-6 left-1/2 z-20 flex size-16 -translate-x-1/2 items-center justify-center rounded-2xl border-2 border-[#2F4BFF] bg-transparent transition-colors"
              : "fixed bottom-6 left-1/2 z-20 flex size-16 -translate-x-1/2 items-center justify-center rounded-2xl border-2 border-[#22C55E] bg-transparent transition-colors"
          }
        >
          <img
            src="/single-icon.png"
            alt=""
            className="size-11 object-contain"
            draggable={false}
          />
        </button>
      </div>
    </div>
  );
}
