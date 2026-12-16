"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Download,
  LogOut,
  MonitorPlay,
  Settings,
  Smartphone,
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

type Tab = "live" | "verses" | "projector";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const ROOM_KEY = "literoom:live-room";
const ROOM_PATTERN = /^[A-Z0-9]{4}$/;

const TABS: { id: Tab; label: string; short: string }[] = [
  { id: "live", label: "Live transcription", short: "Transcription" },
  { id: "verses", label: "Scripture verse", short: "Scripture" },
  { id: "projector", label: "Projector", short: "Projector" },
];

const TAB_LABEL: Record<Tab, string> = {
  live: "live transcription",
  verses: "scripture verses",
  projector: "the projector",
};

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
  const [serviceDate, setServiceDate] = useState("");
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
    const linkedTab = params.get("tab");
    if (linkedTab === "verses" || linkedTab === "projector") {
      setTab(linkedTab);
    }
    setServiceDate(
      new Date()
        .toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
        .toUpperCase(),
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
    const storedVerses = loadStored<VerseItem>(verseKey(roomCode));
    setVerses(storedVerses);
    // Keep mirroring the last projected verse after a reload.
    setCurrent(storedVerses[storedVerses.length - 1] ?? null);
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

  const playClick = useCallback(() => {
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

  const selectTab = useCallback(
    (next: Tab) => {
      setTab(next);
      playClick();
    },
    [playClick],
  );

  const cycleTab = useCallback(() => {
    const next: Tab =
      tab === "live" ? "verses" : tab === "verses" ? "projector" : "live";
    selectTab(next);
  }, [selectTab, tab]);

  if (!roomCode) {
    return (
      <div className="live-page room-notes min-h-screen">
        <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col px-5 pb-10 pt-7">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--live-surface)] p-1.5 ring-1 ring-white/[0.06]">
              <Image
                src="/single-icon.png"
                alt=""
                width={44}
                height={44}
                className="size-full rounded-full object-cover"
                priority
              />
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--live-ink)]">
              Lite Room
            </span>
          </div>

          <div className="mt-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--live-subtle)]">
              Live service notes
            </p>
            <h1 className="mt-3 text-[34px] font-semibold leading-[1.08] tracking-[-0.04em] text-[var(--live-ink)]">
              Welcome to
              <br />
              Lite Room.
            </h1>
            <p className="mt-3 max-w-[350px] text-[14.5px] leading-[1.65] text-[var(--live-muted)]">
              Enter the Room Code shown on the screen to follow the sermon
              notes, the scripture and the verse being projected.
            </p>
          </div>

          <form
            onSubmit={joinRoom}
            className="mt-8 rounded-[28px] bg-[var(--live-surface)] p-5 sm:p-6"
          >
            <label
              htmlFor="room-code"
              className="block text-center text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--live-subtle)]"
            >
              Room code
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
              className="mt-3 h-16 w-full rounded-[20px] border border-transparent bg-[var(--live-soft)] pl-[0.34em] text-center font-mono text-[28px] font-semibold uppercase tracking-[0.34em] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)] focus:border-[#2f4bff]/70 focus:ring-4 focus:ring-[#2f4bff]/25"
            />

            {joinError ? (
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] font-medium text-[#ff9e9e]">
                <TriangleAlert className="size-3.5" />
                {joinError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={codeInput.length !== 4}
              className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--live-accent)] text-[14px] font-semibold text-white transition-colors hover:bg-[var(--live-accent-strong)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-35"
            >
              Join
              <ArrowRight className="size-4" />
            </button>

            <p className="mt-3 text-center text-[11.5px] leading-relaxed text-[var(--live-faint)]">
              The code is on the Main Output panel in Lite Room.
            </p>
          </form>

          {!isLiveConfigured ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-[20px] bg-[#141a36] p-3.5 text-[12px] leading-relaxed text-[#b9c6ff]">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              Live sync is not configured. Add the Supabase keys to the landing
              project.
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  const nextTab: Tab =
    tab === "live" ? "verses" : tab === "verses" ? "projector" : "live";

  return (
    <div className="live-page room-notes min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col px-5 pb-32 pt-7">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--live-surface)] p-1.5 ring-1 ring-white/[0.06]">
              <Image
                src="/single-icon.png"
                alt="Lite Room"
                width={44}
                height={44}
                className="size-full rounded-full object-cover"
                priority
              />
            </span>
            <span className="text-[15px] font-medium text-[var(--live-subtle)]">
              Lite Room
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowSettings((value) => !value)}
            aria-label="Room settings"
            aria-expanded={showSettings}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--live-surface)] text-[var(--live-muted)] ring-1 ring-white/[0.05] transition-colors hover:bg-[var(--live-soft)] hover:text-[var(--live-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
          >
            <Settings className="size-[18px]" strokeWidth={1.8} />
          </button>
        </header>

        {showInstall ? (
          <div className="mt-4 flex items-center gap-2.5 rounded-full bg-[var(--live-surface)] py-1.5 pl-4 pr-1.5">
            <Smartphone className="size-4 shrink-0 text-[var(--live-accent-light)]" />
            <p className="min-w-0 flex-1 truncate text-[11.5px] text-[var(--live-muted)]">
              Add Lite Room to your Home Screen
            </p>
            <button
              type="button"
              onClick={installApp}
              className="h-8 shrink-0 rounded-full bg-[var(--live-accent)] px-4 text-[11px] font-semibold text-white transition-colors hover:bg-[var(--live-accent-strong)]"
            >
              Install
            </button>
            <button
              type="button"
              onClick={() => setShowInstall(false)}
              aria-label="Dismiss install prompt"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-[var(--live-faint)] transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}

        {showIosHint ? (
          <div className="mt-4 flex items-center gap-2.5 rounded-full bg-[var(--live-surface)] py-1.5 pl-4 pr-1.5">
            <Smartphone className="size-4 shrink-0 text-[var(--live-accent-light)]" />
            <p className="min-w-0 flex-1 truncate text-[11.5px] text-[var(--live-muted)]">
              Safari: Share, then “Add to Home Screen”
            </p>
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
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-[var(--live-faint)] transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}

        {showSettings ? (
          <div className="mt-4 rounded-[24px] bg-[var(--live-surface)] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--live-subtle)]">
                Room
              </span>
              <span className="font-mono text-[18px] font-semibold tracking-[0.22em] text-[var(--live-ink)]">
                {roomCode}
              </span>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={downloadNotes}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--live-soft)] text-[11.5px] font-medium text-[var(--live-muted)] transition-colors hover:bg-[#232838] hover:text-white"
              >
                <Download className="size-4" />
                Download notes
              </button>
              <button
                type="button"
                onClick={leaveRoom}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#32181e] text-[11.5px] font-medium text-[#f0a0ad] transition-colors hover:bg-[#3c1c24]"
              >
                <LogOut className="size-4" />
                Leave room
              </button>
            </div>
          </div>
        ) : null}

        {/* Service header ------------------------------------------------ */}
        <section className="mt-10">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--live-subtle)]">
              {serviceDate}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--live-subtle)]">
              <span
                className={
                  connected
                    ? "size-1.5 rounded-full bg-emerald-400"
                    : "size-1.5 rounded-full bg-amber-400"
                }
              />
              {connected ? "Live" : "Connecting"}
            </span>
          </div>
          <h1 className="mt-4 text-[34px] font-semibold leading-none tracking-[-0.04em] text-[var(--live-ink)]">
            Live service
          </h1>
          <p className="mt-3 text-[14px] text-[var(--live-subtle)]">
            Room{" "}
            <span className="font-mono font-medium tracking-[0.16em] text-[var(--live-muted)]">
              {roomCode}
            </span>
          </p>
        </section>

        {/* Tabs: a quiet pill for the three live pages ------------------- */}
        <div className="mt-7 rounded-full bg-[var(--live-surface)] p-1">
          <div className="grid grid-cols-3" role="tablist">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                aria-label={item.label}
                onClick={() => selectTab(item.id)}
                className={`h-10 rounded-full px-1 text-[12px] font-semibold tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] ${
                  tab === item.id
                    ? "bg-[var(--live-accent)] text-white"
                    : "text-[var(--live-subtle)] hover:text-[var(--live-ink)]"
                }`}
              >
                {item.short}
              </button>
            ))}
          </div>
        </div>

        <div
          key={tab}
          className="mt-5 flex flex-1 flex-col"
          style={{ animation: "live-panel-in 240ms ease-out" }}
        >
          {tab === "live" ? (
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-2">
                    <span
                      className={`absolute inline-flex size-full rounded-full opacity-50 ${
                        connected ? "animate-ping bg-emerald-400" : "bg-amber-400"
                      }`}
                    />
                    <span
                      className={`relative inline-flex size-2 rounded-full ${
                        connected ? "bg-emerald-400" : "bg-amber-400"
                      }`}
                    />
                  </span>
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--live-subtle)]">
                    {connected ? "Listening live" : "Connecting"}
                  </span>
                </div>
                <span className="text-[11px] text-[var(--live-faint)]">
                  {notes.length === 0 ? "Waiting" : `${notes.length} lines`}
                </span>
              </div>

              <div className="mt-3 max-h-[54vh] min-h-[280px] overflow-y-auto rounded-[26px] bg-[var(--live-surface)] p-5">
                {notes.length === 0 ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-[var(--live-soft)] text-[var(--live-subtle)]">
                      <AudioLines className="size-5" />
                    </span>
                    <p className="mt-4 max-w-[230px] text-[13.5px] leading-relaxed text-[var(--live-faint)]">
                      The pastor&apos;s words will appear here as they speak.
                    </p>
                  </div>
                ) : (
                  <ol className="space-y-5">
                    {notes.map((note) => (
                      <li key={note.id} className="flex gap-3.5">
                        <span className="mt-1 w-10 shrink-0 font-mono text-[10px] text-[var(--live-faint)]">
                          {note.time}
                        </span>
                        <p className="text-[14.5px] leading-[1.65] text-[var(--live-muted)]">
                          {note.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
                <div ref={notesEndRef} />
              </div>

              {notes.length > 0 ? (
                <button
                  type="button"
                  onClick={downloadNotes}
                  className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--live-surface)] text-[12px] font-medium text-[var(--live-muted)] transition-colors hover:bg-[var(--live-soft)] hover:text-white"
                >
                  <Download className="size-4" />
                  Download notes
                </button>
              ) : null}
            </div>
          ) : null}

          {tab === "verses" ? (
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--live-subtle)]">
                  Detected verses
                </span>
                <span className="text-[11px] text-[var(--live-faint)]">
                  {verses.length === 0 ? "None yet" : `${verses.length} found`}
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {verses.length === 0 ? (
                  <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[26px] bg-[var(--live-surface)] p-5 text-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-[var(--live-soft)] text-[var(--live-subtle)]">
                      <BookOpen className="size-5" />
                    </span>
                    <p className="mt-4 max-w-[230px] text-[13.5px] leading-relaxed text-[var(--live-faint)]">
                      Verses detected from the sermon will collect here.
                    </p>
                  </div>
                ) : (
                  [...verses].reverse().map((verse) => {
                    const onScreen =
                      current?.reference === verse.reference &&
                      current?.text === verse.text;
                    return (
                      <article
                        key={verse.id}
                        className={`rounded-[24px] p-5 ${
                          onScreen
                            ? "bg-[#141a33] ring-1 ring-[#2f4bff]/45"
                            : "bg-[var(--live-surface)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <h2 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[var(--live-ink)]">
                              {verse.reference}
                            </h2>
                            {onScreen ? (
                              <span className="shrink-0 rounded-full bg-[#2f4bff] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-white">
                                On screen
                              </span>
                            ) : null}
                          </div>
                          <span className="shrink-0 text-[10.5px] text-[var(--live-faint)]">
                            {verse.time}
                          </span>
                        </div>
                        <p className="mt-2.5 line-clamp-4 text-[13.5px] leading-[1.65] text-[var(--live-muted)]">
                          {verse.text}
                        </p>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          ) : null}

          {tab === "projector" ? (
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--live-subtle)]">
                  Projector output
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--live-surface)] px-3 py-1 text-[10px] font-medium text-[var(--live-muted)]">
                  <span
                    className={`size-1.5 rounded-full ${
                      current ? "bg-emerald-400" : "bg-[var(--live-faint)]"
                    }`}
                  />
                  {current ? "On screen" : "Idle"}
                </span>
              </div>

              <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-[26px] bg-[#050505] ring-1 ring-white/[0.08]">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(77,153,255,0.22),transparent_60%)]" />

                {current ? (
                  <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
                    <div className="text-[9px] font-bold uppercase tracking-[0.32em] text-sky-300">
                      {current.reference}
                      {current.translation
                        ? ` (${current.translation})`
                        : ""}
                    </div>
                    <p className="mt-3.5 line-clamp-6 text-balance text-[14.5px] leading-[1.4] text-white">
                      {current.text}
                    </p>
                  </div>
                ) : (
                  <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
                    <MonitorPlay className="size-5 text-white/25" />
                    <p className="mt-3 text-[12px] leading-relaxed text-white/35">
                      Nothing is on the screen yet.
                      <br />
                      The projected verse will appear here.
                    </p>
                  </div>
                )}

                <div className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 text-[7px] font-semibold uppercase tracking-[0.3em] text-white/25">
                  <img
                    src="/lite-room-mark.png"
                    alt=""
                    className="size-3 object-contain opacity-60"
                  />
                  Lite Room
                </div>
              </div>

              <p className="mt-3 text-center text-[11px] leading-relaxed text-[var(--live-faint)]">
                Mirrors what the congregation sees on the projector.
              </p>

              {verses.length > 0 ? (
                <div className="mt-5">
                  <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--live-subtle)]">
                    Recently on screen
                  </p>
                  <div className="mt-2 space-y-2">
                    {[...verses]
                      .slice(-4)
                      .reverse()
                      .map((verse) => (
                        <div
                          key={verse.id}
                          className="flex items-center justify-between rounded-2xl bg-[var(--live-surface)] px-4 py-3"
                        >
                          <span className="truncate text-[12.5px] font-medium text-[var(--live-ink)]">
                            {verse.reference}
                          </span>
                          <span className="shrink-0 text-[10.5px] text-[var(--live-faint)]">
                            {verse.time}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* One icon-only control that walks through the three pages ------- */}
        <div
          className="pointer-events-none fixed inset-x-0 z-20 flex justify-center px-5"
          style={{ bottom: "calc(1.5rem + env(safe-area-inset-bottom))" }}
        >
          <button
            type="button"
            onClick={cycleTab}
            aria-label={`Show ${TAB_LABEL[nextTab]}`}
            title={`Show ${TAB_LABEL[nextTab]}`}
            className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-[var(--live-surface)] p-2 shadow-[0_14px_32px_rgba(0,0,0,0.55)] ring-1 ring-white/[0.08] transition-colors duration-200 hover:bg-[var(--live-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] active:scale-95"
          >
            <img
              src="/single-icon.png"
              alt=""
              className="size-full rounded-[10px] object-contain"
              draggable={false}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
