"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Download,
  LogOut,
  MonitorPlay,
  Moon,
  NotebookPen,
  Settings,
  Smartphone,
  Sun,
  TriangleAlert,
  X,
} from "lucide-react";

import {
  contentSignature,
  plainNotesExport,
  structureNotes,
  structuredToMarkdown,
  type PersonalNote,
  type StructuredNotes,
  type TranscriptLine,
  type VerseItem,
} from "@/lib/notes-structure";
import {
  getBrowserSupabase,
  isLiveConfigured,
} from "@/lib/supabase-browser";
import { MuseIcon, MyNotesPage, NotesDocument } from "./notes-doc";

type LiveMessage =
  | { type: "VERSE"; reference: string; text: string; translation?: string }
  | { type: "TRANSCRIPT"; text: string }
  | { type: "RECORDING"; active: boolean }
  | { type: "CLEAR" };

type Tab = "live" | "mynotes" | "verses" | "projector";

type RoomTheme = "dark" | "white";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const ROOM_KEY = "literoom:live-room";
const THEME_KEY = "literoom:live-theme";
const ROOM_PATTERN = /^[A-Z0-9]{4}$/;
const AUTO_STRUCTURE_IDLE_MS = 120_000;

const TABS: {
  id: Tab;
  label: string;
  short: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  iconClass: string;
}[] = [
  {
    id: "live",
    label: "Room notes",
    short: "Notes",
    icon: MuseIcon,
    iconClass: "h-[17px] w-[25px]",
  },
  {
    id: "mynotes",
    label: "My notes",
    short: "My Notes",
    icon: NotebookPen,
    iconClass: "size-[17px]",
  },
  {
    id: "verses",
    label: "Scripture verse",
    short: "Scripture",
    icon: BookOpen,
    iconClass: "size-[18px]",
  },
  {
    id: "projector",
    label: "Projector",
    short: "Projector",
    icon: MonitorPlay,
    iconClass: "size-[18px]",
  },
];

function noteKey(roomCode: string) {
  return `literoom:live-notes:${roomCode}`;
}

function verseKey(roomCode: string) {
  return `literoom:live-verses:${roomCode}`;
}

function personalKey(roomCode: string) {
  return `literoom:live-personal:${roomCode}`;
}

function structuredKey(roomCode: string) {
  return `literoom:live-structured:${roomCode}`;
}

function titleKey(roomCode: string) {
  return `literoom:live-title:${roomCode}`;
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

function loadStoredObject<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as T;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function loadStoredString(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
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
  const [notes, setNotes] = useState<TranscriptLine[]>([]);
  const [verses, setVerses] = useState<VerseItem[]>([]);
  const [current, setCurrent] = useState<VerseItem | null>(null);
  const [connected, setConnected] = useState(false);
  const [recording, setRecording] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [loadedRoom, setLoadedRoom] = useState<string | null>(null);
  const [serviceDate, setServiceDate] = useState("");
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);
  const [personalNotes, setPersonalNotes] = useState<PersonalNote[]>([]);
  const [structured, setStructured] = useState<StructuredNotes | null>(null);
  const [docTitle, setDocTitle] = useState("Live service");
  const [notesView, setNotesView] = useState<"live" | "outline">("live");
  const [autoOutlineReady, setAutoOutlineReady] = useState(false);
  const [theme, setTheme] = useState<RoomTheme>("dark");

  const latestRef = useRef({
    notes,
    verses,
    personalNotes,
    structured,
    docTitle,
    serviceDate,
  });

  useEffect(() => {
    latestRef.current = {
      notes,
      verses,
      personalNotes,
      structured,
      docTitle,
      serviceDate,
    };
  }, [notes, verses, personalNotes, structured, docTitle, serviceDate]);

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
    if (
      linkedTab === "mynotes" ||
      linkedTab === "my-notes" ||
      linkedTab === "verses" ||
      linkedTab === "projector"
    ) {
      setTab(linkedTab === "my-notes" ? "mynotes" : linkedTab);
    }
    try {
      if (localStorage.getItem(THEME_KEY) === "white") setTheme("white");
    } catch {
      // The default dark theme still works.
    }
    setServiceDate(
      new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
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

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: RoomTheme = current === "dark" ? "white" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Theme still applies for this session.
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "white" ? "#ffffff" : "#07080d");
    }
  }, [theme]);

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
      setPersonalNotes([]);
      setStructured(null);
      setDocTitle("Live service");
      setNotesView("live");
      setAutoOutlineReady(false);
      setRecording(false);
      setLoadedRoom(null);
      return;
    }
    const storedNotes = loadStored<TranscriptLine>(noteKey(roomCode));
    const storedVerses = loadStored<VerseItem>(verseKey(roomCode));
    const storedPersonal = loadStored<PersonalNote>(personalKey(roomCode));
    const storedStructured = loadStoredObject<StructuredNotes>(
      structuredKey(roomCode),
    );
    const validStructured =
      storedStructured && Array.isArray(storedStructured.sections)
        ? storedStructured
        : null;
    setNotes(storedNotes);
    setVerses(storedVerses);
    // Keep mirroring the last projected verse after a reload.
    setCurrent(storedVerses[storedVerses.length - 1] ?? null);
    setPersonalNotes(storedPersonal);
    setStructured(validStructured);
    setDocTitle(loadStoredString(titleKey(roomCode)) ?? "Live service");
    // Reopen the saved outline when nothing new has arrived since it was
    // saved (or after the live stream was cleared). Otherwise stay on the
    // live document so the newest lines are visible.
    const upToDate =
      validStructured !== null &&
      (storedNotes.length === 0 ||
        validStructured.sourceSignature ===
          contentSignature(storedNotes, storedPersonal, storedVerses));
    setNotesView(upToDate ? "outline" : "live");
    setAutoOutlineReady(false);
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
      localStorage.setItem(
        personalKey(roomCode),
        JSON.stringify(personalNotes.slice(-200)),
      );
      if (structured) {
        localStorage.setItem(
          structuredKey(roomCode),
          JSON.stringify(structured),
        );
      } else {
        localStorage.removeItem(structuredKey(roomCode));
      }
      localStorage.setItem(titleKey(roomCode), docTitle);
    } catch {
      // Storage can be unavailable; the session still works.
    }
  }, [
    notes,
    verses,
    personalNotes,
    structured,
    docTitle,
    roomCode,
    loadedRoom,
  ]);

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

        if (message.type === "RECORDING") {
          setRecording(Boolean(message.active));
          return;
        }

        if (message.type === "TRANSCRIPT") {
          const text = String(message.text ?? "").trim();
          if (!text) return;
          setNotes((list) => [
            ...list.slice(-299),
            { id: Date.now() + Math.random(), time: clockTime(), text },
          ]);
          // New words always bring the reader back to the live room notes,
          // even if an older structured outline was open.
          setNotesView("live");
          setAutoOutlineReady(false);
          return;
        }

        if (message.type === "CLEAR") {
          // When a service wraps up, structure and save what was captured
          // before clearing the live stream for the next session.
          const latest = latestRef.current;
          const hasContent =
            latest.notes.length > 0 ||
            latest.personalNotes.length > 0 ||
            latest.verses.length > 0;
          if (hasContent) {
            const doc = structureNotes({
              roomCode,
              title: latest.docTitle,
              serviceDate: latest.serviceDate,
              transcript: latest.notes,
              personalNotes: latest.personalNotes,
              verses: latest.verses,
            });
            setStructured(doc);
            setNotesView("outline");
            setAutoOutlineReady(false);
            try {
              localStorage.setItem(
                structuredKey(roomCode),
                JSON.stringify(doc),
              );
            } catch {
              // Storage can be unavailable; state still holds the outline.
            }
          }
          setCurrent(null);
          setNotes([]);
          setVerses([]);
          setPersonalNotes([]);
        }
      })
      .subscribe((status) => {
        const subscribed = status === "SUBSCRIBED";
        setConnected(subscribed);
        if (!subscribed) setRecording(false);
      });

    return () => {
      void client.removeChannel(channel);
    };
  }, [roomCode]);

  // If the sermon goes quiet after transcription, structure and save the
  // notes automatically so nothing is lost once the phone is put away.
  useEffect(() => {
    if (!roomCode || loadedRoom !== roomCode) return;
    if (notes.length < 4) return;
    const signature = contentSignature(notes, personalNotes, verses);
    if (structured?.sourceSignature === signature) return;

    const timer = window.setTimeout(() => {
      const latest = latestRef.current;
      if (latest.notes.length < 4) return;
      const latestSignature = contentSignature(
        latest.notes,
        latest.personalNotes,
        latest.verses,
      );
      if (latest.structured?.sourceSignature === latestSignature) return;
      const doc = structureNotes({
        roomCode,
        title: latest.docTitle,
        serviceDate: latest.serviceDate,
        transcript: latest.notes,
        personalNotes: latest.personalNotes,
        verses: latest.verses,
      });
      setStructured(doc);
      setAutoOutlineReady(true);
      try {
        localStorage.setItem(structuredKey(roomCode), JSON.stringify(doc));
      } catch {
        // Storage can be unavailable; state still holds the outline.
      }
    }, AUTO_STRUCTURE_IDLE_MS);

    return () => window.clearTimeout(timer);
  }, [notes, personalNotes, verses, structured, roomCode, loadedRoom]);

  const addPersonalNote = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setPersonalNotes((list) => [
      ...list.slice(-199),
      { id: Date.now() + Math.random(), time: clockTime(), text: clean },
    ]);
  }, []);

  const updatePersonalNote = useCallback((id: number, text: string) => {
    setPersonalNotes((list) =>
      list.map((note) => (note.id === id ? { ...note, text } : note)),
    );
  }, []);

  const deletePersonalNote = useCallback((id: number) => {
    setPersonalNotes((list) => list.filter((note) => note.id !== id));
  }, []);

  const structureAndSave = useCallback(() => {
    if (!roomCode) return;
    const doc = structureNotes({
      roomCode,
      title: docTitle,
      serviceDate,
      transcript: notes,
      personalNotes,
      verses,
    });
    setStructured(doc);
    setAutoOutlineReady(false);
    setNotesView("outline");
    try {
      localStorage.setItem(structuredKey(roomCode), JSON.stringify(doc));
    } catch {
      // Storage can be unavailable; state still holds the outline.
    }
  }, [roomCode, docTitle, serviceDate, notes, personalNotes, verses]);

  const handleStructure = useCallback(() => {
    structureAndSave();
  }, [structureAndSave]);

  const changeNotesView = useCallback((next: "live" | "outline") => {
    setNotesView(next);
    if (next === "live") setAutoOutlineReady(false);
  }, []);

  const saveFile = useCallback(
    (filename: string, content: string, mime: string) => {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    [],
  );

  const downloadStructured = useCallback(() => {
    if (!roomCode || !structured) return;
    saveFile(
      `lite-room-notes-${roomCode}.md`,
      structuredToMarkdown(structured, roomCode),
      "text/markdown;charset=utf-8",
    );
  }, [roomCode, structured, saveFile]);

  const downloadNotes = useCallback(() => {
    if (structured) {
      downloadStructured();
      return;
    }
    saveFile(
      `lite-room-notes-${roomCode ?? "service"}.txt`,
      plainNotesExport({
        roomCode,
        title: docTitle,
        transcript: notes,
        personalNotes,
      }),
      "text/plain;charset=utf-8",
    );
  }, [
    structured,
    downloadStructured,
    roomCode,
    docTitle,
    notes,
    personalNotes,
    saveFile,
  ]);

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
      setRecording(false);
      setTab("live");
      setShowSettings(false);
    },
    [codeInput],
  );

  const leaveRoom = useCallback(() => {
    setRoomCode(null);
    setCodeInput("");
    setJoinError("");
    setConnected(false);
    setRecording(false);
    setNotes([]);
    setVerses([]);
    setCurrent(null);
    setPersonalNotes([]);
    setStructured(null);
    setDocTitle("Live service");
    setNotesView("live");
    setAutoOutlineReady(false);
    setShowSettings(false);
    setTab("live");
    try {
      localStorage.removeItem(ROOM_KEY);
    } catch {
      // Nothing else to clean up.
    }
  }, []);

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
      setShowSettings(false);
      playClick();
    },
    [playClick],
  );

  if (!roomCode) {
    return (
      <div
        className="live-page room-notes min-h-screen"
        data-theme={theme}
      >
        <div className="mx-auto flex min-h-screen w-full max-w-[520px] flex-col px-5 pb-12">
          <header className="flex h-12 shrink-0 items-center gap-2">
            <Image
              src="/lite-room-logo.png"
              alt="Lite Room"
              width={32}
              height={32}
              className="size-8 shrink-0 object-contain"
              priority
            />
            <span className="text-[13px] font-bold tracking-[-0.01em] text-[var(--live-ink)]">
              Lite Room
            </span>
            <span className="ml-auto text-[11px] text-[var(--live-faint)]">
              Live service
            </span>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </header>

          <div className="flex flex-1 flex-col justify-center py-10">
            <span className="flex size-14 items-center justify-center rounded-[12px] bg-[var(--live-surface)] ring-1 ring-[var(--live-hairline)]">
              <NotebookPen className="size-6 text-[var(--live-accent-light)]" />
            </span>

            <h1 className="mt-5 text-[34px] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--live-ink)]">
              Welcome to
              <br />
              Lite Room.
            </h1>
            <p className="mt-2.5 max-w-[360px] text-[14px] leading-[1.65] text-[var(--live-muted)]">
              Enter the Room Code shown on the screen to follow the sermon
              notes, the scripture and the verse being projected.
            </p>

            <form onSubmit={joinRoom} className="mt-7">
              <label
                htmlFor="room-code"
                className="block text-[12px] font-bold text-[var(--live-muted)]"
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
                className="mt-2 h-12 w-full rounded-[8px] border border-[var(--live-hairline-strong)] bg-[var(--live-surface)] pl-[0.3em] text-center text-[22px] font-bold uppercase tracking-[0.3em] text-[var(--live-ink)] outline-none transition-colors placeholder:text-[var(--live-faint)] focus:border-[var(--live-accent)] focus:ring-2 focus:ring-[var(--live-accent)]/25"
              />

              {joinError ? (
                <p className="mt-2.5 flex items-center gap-1.5 text-[12px] font-medium text-[var(--live-danger)]">
                  <TriangleAlert className="size-3.5" />
                  {joinError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={codeInput.length !== 4}
                className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[var(--live-accent)] text-[14px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] active:translate-y-px disabled:cursor-not-allowed disabled:bg-[var(--live-soft)] disabled:text-[var(--live-faint)]"
              >
                Join room
                <ArrowRight className="size-4" />
              </button>

              <p className="mt-3 text-[12px] leading-relaxed text-[var(--live-faint)]">
                The code is on the Main Output panel in Lite Room.
              </p>
            </form>

            {!isLiveConfigured ? (
              <div className="mt-5 flex items-start gap-2.5 rounded-[8px] bg-[var(--live-card)] px-3.5 py-3 ring-1 ring-[var(--live-accent)]/15">
                <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-[var(--live-accent-light)]" />
                <p className="text-[12px] leading-relaxed text-[var(--live-card-ink)]">
                  Live sync is not configured. Add the Supabase keys to the
                  landing project.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const canStructure =
    notes.length > 0 || personalNotes.length > 0 || verses.length > 0;
  const hasLiveContent = canStructure;
  const liveSignature = contentSignature(notes, personalNotes, verses);
  const normalizedTitle = docTitle.trim() || "Live service";
  const isStale = Boolean(
    structured &&
      hasLiveContent &&
      (liveSignature !== structured.sourceSignature ||
        structured.title !== normalizedTitle),
  );
  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0];

  return (
    <div
      className="live-page room-notes min-h-screen"
      data-theme={theme}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col">
        {/* Notion-style app bar ------------------------------------------- */}
        <header className="sticky top-0 z-30 bg-[var(--live-bg)]">
          <div className="flex h-12 items-center justify-between gap-2 px-3">
            <div className="flex min-w-0 items-center gap-1.5">
              <Image
                src="/lite-room-logo.png"
                alt="Lite Room"
                width={32}
                height={32}
                className="size-8 shrink-0 object-contain"
                priority
              />
              <ChevronRight className="size-3 shrink-0 text-[var(--live-faint)]" />
              <span className="truncate text-[13px] font-bold tracking-[-0.01em] text-[var(--live-ink)]">
                Room {roomCode}
              </span>
              <ChevronRight className="size-3 shrink-0 text-[var(--live-faint)]" />
              <span className="shrink-0 truncate text-[12px] text-[var(--live-faint)]">
                {activeTab.short}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
              <button
                type="button"
                onClick={() => setShowSettings((value) => !value)}
                aria-label="Room settings"
                aria-expanded={showSettings}
                className="flex size-8 shrink-0 items-center justify-center rounded-[6px] text-[var(--live-muted)] transition-colors hover:bg-[var(--live-hover-strong)] hover:text-[var(--live-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
              >
                <Settings className="size-4" strokeWidth={1.9} />
              </button>
            </div>
          </div>

          {showSettings ? (
            <div className="border-t border-[var(--live-hairline)] px-2 py-1.5">
              <button
                type="button"
                onClick={() => {
                  downloadNotes();
                  setShowSettings(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left transition-colors hover:bg-[var(--live-hover-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
              >
                <Download className="size-4 shrink-0 text-[var(--live-subtle)]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium text-[var(--live-ink)]">
                    Download notes
                  </span>
                  <span className="block text-[11px] text-[var(--live-faint)]">
                    {structured
                      ? "Markdown outline saved on this device"
                      : "Plain-text backup of this room"}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={leaveRoom}
                className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left text-[var(--live-danger)] transition-colors hover:bg-[var(--live-danger-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
              >
                <LogOut className="size-4 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium">
                    Leave room
                  </span>
                  <span className="block text-[11px] text-[var(--live-danger-muted)]">
                    Forget {roomCode} on this device
                  </span>
                </span>
              </button>
            </div>
          ) : null}
        </header>

        {/* Live audio: full-width waveform directly below the app bar ------ */}
        <div className="px-10 pb-2 pt-4">
          <LiveAudioIndicator connected={connected} recording={recording} />
        </div>

        {showInstall ? (
          <div className="flex items-center gap-2 border-b border-[var(--live-hairline)] px-3 py-2">
            <Smartphone className="size-3.5 shrink-0 text-[var(--live-subtle)]" />
            <p className="min-w-0 flex-1 truncate text-[12px] text-[var(--live-muted)]">
              Add Lite Room to your Home Screen
            </p>
            <button
              type="button"
              onClick={installApp}
              className="h-7 shrink-0 rounded-[5px] bg-[var(--live-accent)] px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)]"
            >
              Install
            </button>
            <button
              type="button"
              onClick={() => setShowInstall(false)}
              aria-label="Dismiss install prompt"
              className="flex size-7 shrink-0 items-center justify-center rounded-[5px] text-[var(--live-faint)] transition-colors hover:bg-[var(--live-hover-strong)] hover:text-[var(--live-ink)]"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}

        {showIosHint ? (
          <div className="flex items-center gap-2 border-b border-[var(--live-hairline)] px-3 py-2">
            <Smartphone className="size-3.5 shrink-0 text-[var(--live-subtle)]" />
            <p className="min-w-0 flex-1 truncate text-[12px] text-[var(--live-muted)]">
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
              className="flex size-7 shrink-0 items-center justify-center rounded-[5px] text-[var(--live-faint)] transition-colors hover:bg-[var(--live-hover-strong)] hover:text-[var(--live-ink)]"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}

        <div
          key={tab}
          id="room-page-panel"
          role="tabpanel"
          aria-labelledby={`room-tab-${tab}`}
          className="flex flex-1 flex-col px-4 pb-36"
          style={{ animation: "live-panel-in 200ms ease-out" }}
        >
          {tab === "live" ? (
            <NotesDocument
              roomCode={roomCode}
              connected={connected}
              serviceDate={serviceDate}
              title={docTitle}
              onTitleChange={setDocTitle}
              transcript={notes}
              structured={structured}
              view={notesView}
              onViewChange={changeNotesView}
              isStale={isStale}
              autoOutlineReady={autoOutlineReady}
              canStructure={canStructure}
              onStructure={handleStructure}
              onDownloadStructured={downloadStructured}
            />
          ) : null}

          {tab === "mynotes" ? (
            <MyNotesPage
              personalNotes={personalNotes}
              onAddNote={addPersonalNote}
              onUpdateNote={updatePersonalNote}
              onDeleteNote={deletePersonalNote}
            />
          ) : null}

          {tab === "verses" ? (
            <div className="flex flex-1 flex-col">
              <header className="pb-4 pt-5">
                <h1 className="text-[30px] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--live-ink)]">
                  Scripture
                </h1>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--live-faint)]">
                  {verses.length === 0
                    ? "Verses detected during the sermon will collect here."
                    : `${verses.length} ${
                        verses.length === 1 ? "verse" : "verses"
                      } detected · newest first`}
                </p>
              </header>

              <div className="border-t border-[var(--live-hairline)]">
                {verses.length === 0 ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center px-5 py-10 text-center">
                    <span className="flex size-10 items-center justify-center rounded-[8px] bg-[var(--live-surface)] text-[var(--live-faint)]">
                      <BookOpen className="size-5" />
                    </span>
                    <p className="mt-3 max-w-[240px] text-[13px] leading-relaxed text-[var(--live-faint)]">
                      When a verse is detected, it will appear here.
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
                        className="border-b border-[var(--live-hairline)] py-4 first:pt-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <BookOpen className="size-4 shrink-0 text-[var(--live-subtle)]" />
                            <h2 className="truncate text-[15px] font-bold tracking-[-0.01em] text-[var(--live-ink)]">
                              {verse.reference}
                            </h2>
                            {onScreen ? (
                              <span className="shrink-0 rounded-[4px] bg-[var(--live-accent)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white">
                                On screen
                              </span>
                            ) : null}
                          </div>
                          <span className="shrink-0 text-[11px] text-[var(--live-faint)]">
                            {verse.time}
                          </span>
                        </div>
                        <p className="mt-2 pl-6 text-[14px] leading-[1.68] text-[var(--live-muted)]">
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
              <header className="pb-4 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <h1 className="text-[30px] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--live-ink)]">
                    Projector
                  </h1>
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--live-hairline)] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--live-subtle)]">
                    <span
                      className={`size-1.5 rounded-full ${
                        current
                          ? "bg-[var(--live-success)]"
                          : "bg-[var(--live-faint)]"
                      }`}
                    />
                    {current ? "On screen" : "Idle"}
                  </span>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--live-faint)]">
                  Mirrors what the congregation sees.
                </p>
              </header>

              <div className="relative aspect-video w-full overflow-hidden rounded-[8px] border border-[var(--live-hairline-strong)] bg-[#050505]">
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

                <div className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 text-[7px] font-bold uppercase tracking-[0.3em] text-white/25">
                  <img
                    src="/lite-room-mark.png"
                    alt=""
                    className="size-3 object-contain opacity-60"
                  />
                  Lite Room
                </div>
              </div>

              {verses.length > 0 ? (
                <div className="mt-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--live-faint)]">
                    Recently on screen
                  </p>
                  <div className="mt-1 border-t border-[var(--live-hairline)]">
                    {[...verses]
                      .slice(-4)
                      .reverse()
                      .map((verse) => (
                        <div
                          key={verse.id}
                          className="flex items-center justify-between gap-3 border-b border-[var(--live-hairline)] py-3"
                        >
                          <span className="truncate text-[13px] font-medium text-[var(--live-muted)]">
                            {verse.reference}
                          </span>
                          <span className="shrink-0 text-[11px] text-[var(--live-faint)]">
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
      </div>

      {/* Bottom navigation: the four room pages ------------------------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-32"
        style={{
          background:
            "linear-gradient(to top, var(--live-bg) 0%, var(--live-bg) 42%, transparent 100%)",
        }}
      />
      <nav
        role="tablist"
        aria-label="Room pages"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      >
        <div className="pointer-events-auto grid w-full max-w-[480px] grid-cols-4 gap-1">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                id={`room-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="room-page-panel"
                aria-label={item.label}
                onClick={() => selectTab(item.id)}
                className={`flex h-[52px] flex-col items-center justify-center gap-1 rounded-[16px] text-[10.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] ${
                  active
                    ? "text-[var(--live-accent-light)]"
                    : "text-[var(--live-subtle)] hover:text-[var(--live-ink)]"
                }`}
              >
                <Icon
                  className={item.iconClass}
                  strokeWidth={active ? 2.2 : 1.85}
                />
                <span className="leading-none">{item.short}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}


/* Live audio indicator ---------------------------------------------------- */

const AUDIO_WAVE_LENGTH = 56;
const AUDIO_WAVE_BARS = Array.from({ length: AUDIO_WAVE_LENGTH }, (_, index) => {
  const swell = 0.5 + 0.5 * Math.abs(Math.sin(index * 0.29 + 0.6));
  const detail = 0.32 * Math.abs(Math.sin(index * 1.07 + 0.25));
  return Math.round(6 + 16 * Math.min(1, swell * 0.78 + detail));
});

function LiveAudioIndicator({
  connected,
  recording,
}: {
  connected: boolean;
  recording: boolean;
}) {
  if (!recording) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={
          connected
            ? "Recording is not active"
            : "Connecting to live audio"
        }
        className="pointer-events-none flex h-7 w-full items-center"
      >
        <span
          aria-hidden="true"
          className="block h-[2px] w-full rounded-full bg-[var(--live-subtle)] opacity-55"
        />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Recording live audio"
      className="pointer-events-none flex h-7 w-full items-center gap-[3px]"
    >
      {AUDIO_WAVE_BARS.map((height, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="block min-w-0 flex-1 rounded-full bg-[var(--live-subtle)]"
          style={{
            height: `${height}px`,
            opacity: 0.9,
            transformOrigin: "center",
            animation: `live-wave ${0.72 + (index % 4) * 0.14}s ease-in-out ${
              index * 0.045
            }s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: RoomTheme;
  onToggle: () => void;
}) {
  const white = theme === "white";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={white ? "Switch to dark notes" : "Switch to white notes"}
      aria-pressed={white}
      title={white ? "Dark notes" : "White notes"}
      className="flex size-8 shrink-0 items-center justify-center rounded-[6px] text-[var(--live-muted)] transition-colors hover:bg-[var(--live-hover-strong)] hover:text-[var(--live-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
    >
      {white ? (
        <Moon className="size-4" strokeWidth={1.9} />
      ) : (
        <Sun className="size-4" strokeWidth={1.9} />
      )}
    </button>
  );
}

