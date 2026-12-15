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
  Moon,
  Settings,
  Smartphone,
  Sun,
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
  const [rippleKey, setRippleKey] = useState(-1);
  const [spin, setSpin] = useState(0);
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);
  const [theme, setThemeState] = useState<"light" | "dark">("dark");

  const notesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("literoom:theme");
      if (saved === "light" || saved === "dark") setThemeState(saved);
    } catch {
      // Storage is optional.
    }
  }, []);

  const setTheme = (next: "light" | "dark") => {
    setThemeState(next);
    try {
      localStorage.setItem("literoom:theme", next);
    } catch {
      // Storage is optional.
    }
  };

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
    if (params.get("theme") === "dark") {
      setThemeState("dark");
      try {
        localStorage.setItem("literoom:theme", "dark");
      } catch {
        // Storage is optional.
      }
    } else if (params.get("theme") === "light") {
      setThemeState("light");
      try {
        localStorage.setItem("literoom:theme", "light");
      } catch {
        // Storage is optional.
      }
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
      setRippleKey((key) => key + 1);
      playClick();
    },
    [playClick],
  );

  const cycleTab = useCallback(() => {
    const next: Tab =
      tab === "live" ? "verses" : tab === "verses" ? "projector" : "live";
    setSpin((value) => value + 120);
    selectTab(next);
  }, [selectTab, tab]);

  if (!roomCode) {
    return (
      <div className="live-page room-notes min-h-screen" data-theme={theme}>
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
          <p className="mt-3 max-w-[340px] text-[14.5px] leading-relaxed live-muted">
            Enter the Room Code shown on the screen to follow the sermon notes,
            the scripture and the verse being projected.
          </p>

          <form
            onSubmit={joinRoom}
            className="mt-8 rounded-3xl border border-[var(--live-line)] live-surface p-6"
          >
            <label
              htmlFor="room-code"
              className="block text-center text-[10px] font-semibold uppercase tracking-[0.2em] live-subtle"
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
              className="mt-3 h-16 w-full rounded-2xl border border-[var(--live-line)] live-soft pl-[0.34em] text-center font-mono text-[26px] font-bold uppercase tracking-[0.34em] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)] focus:border-[#2F4BFF]/40 focus:ring-2 focus:ring-[#2F4BFF]/25"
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

            <p className="mt-3 text-center text-[11.5px] leading-relaxed live-subtle">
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

  const tabIndex = TABS.findIndex((item) => item.id === tab);
  const nextTab: Tab =
    tab === "live" ? "verses" : tab === "verses" ? "projector" : "live";
  const nextShort = TABS.find((item) => item.id === nextTab)?.short ?? "Next";

  return (
    <div className="live-page room-notes min-h-screen" data-theme={theme}>
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col px-5 pb-44 pt-6">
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
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label={
                theme === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
              className="flex size-9 items-center justify-center rounded-full live-subtle transition-colors hover:bg-[var(--live-soft)] hover:text-[var(--live-ink)]"
            >
              {theme === "light" ? (
                <Moon className="size-4" />
              ) : (
                <Sun className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings((value) => !value)}
              aria-label="Room settings"
              className="flex size-9 items-center justify-center rounded-full live-muted transition-colors hover:bg-[var(--live-soft)] hover:text-[var(--live-ink)]"
            >
              <Settings className="size-5" />
            </button>
          </div>
        </header>

        {showInstall ? (
          <div className="mt-3 flex items-center gap-2 rounded-full border border-[var(--live-line)] bg-[var(--live-soft)] py-1.5 pl-3 pr-1.5">
            <Smartphone className="size-3.5 shrink-0 text-[#7C9BFF]" />
            <p className="min-w-0 flex-1 truncate text-[11px] live-muted">
              Add Lite Room to your Home Screen
            </p>
            <button
              type="button"
              onClick={installApp}
              className="h-7 shrink-0 rounded-full bg-[#2F4BFF] px-3 text-[10.5px] font-semibold text-white transition-colors hover:bg-[#2540e0]"
            >
              Install
            </button>
            <button
              type="button"
              onClick={() => setShowInstall(false)}
              aria-label="Dismiss install prompt"
              className="flex size-7 shrink-0 items-center justify-center rounded-full live-subtle transition-colors hover:text-[var(--live-ink)]"
            >
              <X className="size-3" />
            </button>
          </div>
        ) : null}

        {showIosHint ? (
          <div className="mt-3 flex items-center gap-2 rounded-full border border-[var(--live-line)] bg-[var(--live-soft)] py-1.5 pl-3 pr-1.5">
            <Smartphone className="size-3.5 shrink-0 text-[#7C9BFF]" />
            <p className="min-w-0 flex-1 truncate text-[11px] live-muted">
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
              className="flex size-7 shrink-0 items-center justify-center rounded-full live-subtle transition-colors hover:text-[var(--live-ink)]"
            >
              <X className="size-3" />
            </button>
          </div>
        ) : null}

        {showSettings ? (
          <div className="mt-3 rounded-2xl border border-[var(--live-line)] live-surface p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] live-subtle">
                Room
              </span>
              <span className="font-mono text-[18px] font-bold tracking-[0.28em] text-[var(--live-ink)]">
                {roomCode}
              </span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={downloadNotes}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl live-soft text-[12px] font-medium live-muted"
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

        {/* Service header ------------------------------------------------ */}
        <section className="mt-8">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
            <span className="live-muted">{serviceDate}</span>
            <span className="live-faint">·</span>
            <span className="inline-flex items-center gap-1.5 live-subtle">
              <span
                className={
                  connected
                    ? "size-1.5 rounded-full bg-emerald-500"
                    : "size-1.5 rounded-full bg-amber-500"
                }
              />
              {connected ? "Live service" : "Connecting"}
            </span>
          </div>
          <h1 className="mt-3 text-[30px] font-semibold leading-[1.05] tracking-[-0.03em] text-[var(--live-ink)]">
            Live service
          </h1>
          <p className="mt-2 text-[15px] leading-none live-muted">
            Room{" "}
            <span className="font-mono font-semibold tracking-[0.16em] text-[var(--live-ink)]">
              {roomCode}
            </span>
          </p>
        </section>

        {/* Tabs: a sliding pill sitting under a status line -------------- */}
        <div className="mt-7">
          <div className="h-px w-full bg-[var(--live-line)]" />
          <div className="relative mt-3 grid grid-cols-3" role="tablist">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 h-10 overflow-hidden rounded-full bg-[linear-gradient(135deg,#FB923C_0%,#C2410C_100%)] shadow-[0_12px_26px_-12px_rgba(249,115,22,0.8)] transition-[left] duration-300 ease-out"
              style={{
                left: `calc(${tabIndex} * (100% / 3) + 4px)`,
                width: "calc(100% / 3 - 8px)",
              }}
            >
              {rippleKey >= 0 ? (
                <span
                  key={rippleKey}
                  className="absolute inset-0 rounded-full bg-white/25"
                  style={{
                    animation: "live-tab-ripple 380ms ease-out forwards",
                    opacity: 0,
                  }}
                />
              ) : null}
            </span>
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                aria-label={item.label}
                onClick={() => selectTab(item.id)}
                className={`relative z-10 h-10 rounded-full px-1 text-[12px] font-semibold tracking-[-0.01em] transition-colors duration-200 ${
                  tab === item.id ? "text-white" : "text-[var(--live-muted)]"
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-2">
                    <span
                      className={`absolute inline-flex size-full rounded-full opacity-60 ${
                        connected ? "animate-ping bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    <span
                      className={`relative inline-flex size-2 rounded-full ${
                        connected ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] live-subtle">
                    {connected ? "Listening live" : "Connecting"}
                  </span>
                </div>
                <span className="text-[10.5px] live-faint">
                  {notes.length === 0 ? "Waiting" : `${notes.length} lines`}
                </span>
              </div>

              <div className="mt-3 max-h-[52vh] min-h-[220px] overflow-y-auto rounded-2xl live-surface p-4">
                {notes.length === 0 ? (
                  <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                    <AudioLines className="size-6 text-[var(--live-faint)]" />
                    <p className="mt-3 max-w-[240px] text-[13px] leading-relaxed live-faint">
                      The pastor&apos;s words will appear here as they speak.
                    </p>
                  </div>
                ) : (
                  <ol className="space-y-3">
                    {notes.map((note) => (
                      <li key={note.id} className="flex gap-2.5">
                        <span className="mt-1 shrink-0 font-mono text-[9.5px] live-faint">
                          {note.time}
                        </span>
                        <p className="text-[13.5px] leading-relaxed live-muted">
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
                  className="mt-3 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl live-soft text-[11.5px] font-medium live-subtle"
                >
                  <Download className="size-3.5" />
                  Download notes
                </button>
              ) : null}
            </div>
          ) : null}

          {tab === "verses" ? (
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] live-subtle">
                  Detected verses
                </span>
                <span className="text-[10.5px] live-faint">
                  {verses.length === 0 ? "None yet" : `${verses.length} found`}
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {verses.length === 0 ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl live-surface p-5 text-center">
                    <BookOpen className="size-6 text-[var(--live-faint)]" />
                    <p className="mt-3 max-w-[240px] text-[13px] leading-relaxed live-faint">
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
                        className={`rounded-2xl p-4 ${
                          onScreen
                            ? "bg-[linear-gradient(135deg,rgba(249,115,22,0.16),rgba(249,115,22,0.03))] ring-1 ring-orange-400/25"
                            : "live-surface"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <h2 className="truncate text-[15px] font-semibold tracking-[-0.01em]">
                              {verse.reference}
                            </h2>
                            {onScreen ? (
                              <span className="shrink-0 rounded-full bg-orange-500/15 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.12em] text-[var(--live-orange)]">
                                On screen
                              </span>
                            ) : null}
                          </div>
                          <span className="shrink-0 text-[10px] live-faint">
                            {verse.time}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-4 text-[13px] leading-relaxed live-muted">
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
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] live-subtle">
                  Projector output
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] ${
                    current
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-[var(--live-soft)] live-faint"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      current
                        ? "animate-pulse bg-emerald-500"
                        : "bg-[var(--live-faint)]"
                    }`}
                  />
                  {current ? "On screen" : "Idle"}
                </span>
              </div>

              <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-2xl bg-[#05060a] ring-1 ring-white/10">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(77,153,255,0.22),transparent_60%)]" />
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" />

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

              <p className="mt-3 text-center text-[11px] leading-relaxed live-faint">
                Mirrors what the congregation sees on the projector.
              </p>

              {verses.length > 0 ? (
                <div className="mt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] live-subtle">
                    Recently on screen
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {[...verses]
                      .slice(-4)
                      .reverse()
                      .map((verse) => (
                        <div
                          key={verse.id}
                          className="flex items-center justify-between rounded-xl live-soft px-3 py-2"
                        >
                          <span className="truncate text-[12px] font-medium">
                            {verse.reference}
                          </span>
                          <span className="shrink-0 text-[10px] live-faint">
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

        {/* One rounded control that walks through the three pages ---------- */}
        <div
          className="pointer-events-none fixed inset-x-0 z-20 flex justify-center px-5"
          style={{ bottom: "calc(1.4rem + env(safe-area-inset-bottom))" }}
        >
          <button
            type="button"
            onClick={cycleTab}
            aria-label={`Show ${TAB_LABEL[nextTab]}`}
            title={`Show ${TAB_LABEL[nextTab]}`}
            className="pointer-events-auto relative flex h-[58px] items-center gap-3 overflow-hidden rounded-full pl-1.5 pr-4 outline-none transition-transform duration-200 active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-white/30"
          >
            {/* Segmented status border; the gaps step round on every tap. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full transition-transform duration-700 ease-out"
              style={{
                transform: `rotate(${spin}deg)`,
                background:
                  "conic-gradient(from -90deg, #2F4BFF 0deg 106deg, transparent 106deg 120deg, #FB923C 120deg 226deg, transparent 226deg 240deg, #7C9BFF 240deg 346deg, transparent 346deg 360deg)",
              }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-[2px] rounded-full bg-[#08080a] shadow-[0_20px_45px_-18px_rgba(0,0,0,0.95)]"
            />
            {rippleKey >= 0 ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] overflow-hidden rounded-full"
              >
                <span
                  key={`fab-${rippleKey}`}
                  className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/60"
                  style={{
                    animation: "live-fab-ripple 580ms cubic-bezier(0.22,1,0.36,1) forwards",
                    opacity: 0,
                  }}
                />
              </span>
            ) : null}
            <span className="relative flex size-[46px] shrink-0 items-center justify-center rounded-full bg-white shadow-[0_8px_20px_-8px_rgba(47,75,255,0.9)]">
              <img
                src="/lite-room-mark.png"
                alt=""
                className="size-7 object-contain"
                draggable={false}
              />
            </span>
            <span className="relative flex flex-col items-start leading-none">
              <span className="text-[8.5px] font-semibold uppercase tracking-[0.22em] text-white/35">
                Next page
              </span>
              <span className="mt-1.5 text-[13px] font-semibold tracking-[-0.01em] text-white">
                {nextShort}
              </span>
            </span>
            <ArrowRight className="relative ml-0.5 size-4 text-white/35" />
          </button>
        </div>
      </div>
    </div>
  );
}
