"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  AudioLines,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Download,
  Hash,
  Lightbulb,
  ListTree,
  Lock,
  PencilLine,
  Radio,
  Search,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";

import type {
  PersonalNote,
  StructuredNotes,
  StructuredSection,
  TranscriptLine,
} from "@/lib/notes-structure";

type Props = {
  roomCode: string;
  connected: boolean;
  serviceDate: string;
  title: string;
  onTitleChange: (value: string) => void;
  transcript: TranscriptLine[];
  structured: StructuredNotes | null;
  view: "live" | "outline";
  onViewChange: (view: "live" | "outline") => void;
  isStale: boolean;
  autoOutlineReady: boolean;
  canStructure: boolean;
  onStructure: () => void;
  onDownloadStructured: () => void;
};

export function NotesDocument({
  roomCode,
  connected,
  serviceDate,
  title,
  onTitleChange,
  transcript,
  structured,
  view,
  onViewChange,
  isStale,
  autoOutlineReady,
  canStructure,
  onStructure,
  onDownloadStructured,
}: Props) {
  const showOutline = view === "outline" && structured !== null;

  return (
    <article className="pb-4">
      <PageHeader
        roomCode={roomCode}
        connected={connected}
        serviceDate={serviceDate}
        title={title}
        onTitleChange={onTitleChange}
        showOutline={showOutline}
        structured={structured}
      />

      {structured ? (
        <ViewSwitch
          showOutline={showOutline}
          isStale={isStale}
          autoOutlineReady={autoOutlineReady}
          onViewChange={onViewChange}
        />
      ) : null}

      {showOutline && structured ? (
        <OutlineBody
          structured={structured}
          isStale={isStale}
          onStructure={onStructure}
          onDownload={onDownloadStructured}
        />
      ) : (
        <LiveBody
          transcript={transcript}
          structured={structured}
          isStale={isStale}
          autoOutlineReady={autoOutlineReady}
          canStructure={canStructure}
          onStructure={onStructure}
        />
      )}
    </article>
  );
}

/* Notion page header ------------------------------------------------------ */

function PageHeader({
  roomCode,
  connected,
  serviceDate,
  title,
  onTitleChange,
  showOutline,
  structured,
}: {
  roomCode: string;
  connected: boolean;
  serviceDate: string;
  title: string;
  onTitleChange: (value: string) => void;
  showOutline: boolean;
  structured: StructuredNotes | null;
}) {
  return (
    <header className="pt-4">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--live-faint)]">
        {showOutline ? "Saved outline" : "Live notes"}
      </span>

      <input
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        aria-label="Note title"
        placeholder="Untitled notes"
        maxLength={80}
        className="room-notes-title mt-1.5 w-full bg-transparent text-[34px] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)]"
      />

      <dl className="mt-3.5 space-y-[7px]">
        <PropertyRow icon={CalendarDays} label="Date">
          {serviceDate || "Today"}
        </PropertyRow>
        <PropertyRow icon={Hash} label="Room">
          <span className="font-bold tracking-[0.14em] text-[var(--live-ink)]">
            {roomCode}
          </span>
        </PropertyRow>
        <PropertyRow icon={Radio} label="Status">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`size-1.5 rounded-full ${
                connected
                  ? "bg-[var(--live-success)]"
                  : "bg-[var(--live-warn)]"
              }`}
            />
            {connected ? "Live, listening" : "Connecting"}
          </span>
        </PropertyRow>
        {showOutline && structured ? (
          <PropertyRow icon={ListTree} label="Outline">
            {structured.stats.sections}{" "}
            {structured.stats.sections === 1 ? "section" : "sections"} ·{" "}
            {structured.stats.points}{" "}
            {structured.stats.points === 1 ? "point" : "points"} ·{" "}
            {structured.stats.scriptures}{" "}
            {structured.stats.scriptures === 1 ? "scripture" : "scriptures"}
          </PropertyRow>
        ) : null}
      </dl>
    </header>
  );
}

function PropertyRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[18px_66px_minmax(0,1fr)] items-center gap-1.5">
      <Icon className="size-3.5 text-[var(--live-faint)]" />
      <dt className="text-[12px] text-[var(--live-faint)]">{label}</dt>
      <dd className="truncate text-[12px] text-[var(--live-muted)]">
        {children}
      </dd>
    </div>
  );
}

/* Live / Outline view tabs ------------------------------------------------ */

function ViewSwitch({
  showOutline,
  isStale,
  autoOutlineReady,
  onViewChange,
}: {
  showOutline: boolean;
  isStale: boolean;
  autoOutlineReady: boolean;
  onViewChange: (view: "live" | "outline") => void;
}) {
  const tabClass =
    "inline-flex h-9 items-center gap-1.5 px-2.5 text-[12.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]";
  const activeClass = "text-[var(--live-accent-light)]";
  const idleClass =
    "text-[var(--live-faint)] hover:text-[var(--live-muted)]";

  return (
    <div className="mt-5 flex items-center justify-between gap-2 border-b border-[var(--live-hairline)]">
      <div role="tablist" aria-label="Notes view" className="flex items-center">
        <button
          type="button"
          role="tab"
          aria-selected={!showOutline}
          onClick={() => onViewChange("live")}
          className={`${tabClass} ${!showOutline ? activeClass : idleClass}`}
        >
          <PencilLine className="size-3.5" />
          Live notes
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={showOutline}
          onClick={() => onViewChange("outline")}
          className={`${tabClass} ${showOutline ? activeClass : idleClass}`}
        >
          <ListTree className="size-3.5" />
          Outline
          {isStale ? (
            <span
              aria-label="Needs update"
              className="ml-0.5 size-1.5 rounded-full bg-[var(--live-warn)]"
            />
          ) : null}
          {autoOutlineReady && !isStale ? (
            <span className="ml-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-[var(--live-accent-light)]">
              Ready
            </span>
          ) : null}
        </button>
      </div>
      <span className="pb-2.5 text-[10.5px] text-[var(--live-faint)]">
        {showOutline ? "Saved" : "Editing"}
      </span>
    </div>
  );
}

/* Live editor ------------------------------------------------------------- */

function LiveBody({
  transcript,
  structured,
  isStale,
  autoOutlineReady,
  canStructure,
  onStructure,
}: {
  transcript: TranscriptLine[];
  structured: StructuredNotes | null;
  isStale: boolean;
  autoOutlineReady: boolean;
  canStructure: boolean;
  onStructure: () => void;
}) {
  const transcriptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = transcriptRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [transcript.length]);

  const structureLabel = structured
    ? isStale
      ? "Update outline & save"
      : "Structure notes again"
    : "Structure & save notes";

  return (
    <>
      {/* Live transcript -------------------------------------------------- */}
      <section className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-bold tracking-[-0.015em] text-[var(--live-ink)]">
            Live transcript
          </h2>
          <span className="text-[11px] text-[var(--live-faint)]">
            {transcript.length === 0
              ? "Waiting"
              : `${transcript.length} ${transcript.length === 1 ? "line" : "lines"}`}
          </span>
        </div>

        {transcript.length === 0 ? (
          <div className="mt-2.5 flex h-[184px] items-center gap-2.5 rounded-[6px] border border-dashed border-[var(--live-dash)] px-3">
            <AudioLines className="size-4 shrink-0 text-[var(--live-faint)]" />
            <p className="text-[13px] leading-relaxed text-[var(--live-faint)]">
              The pastor&apos;s words will appear here as they speak.
            </p>
          </div>
        ) : (
          <div
            ref={transcriptRef}
            tabIndex={0}
            aria-label="Live transcript, scrollable"
            className="mt-2.5 h-[184px] overflow-y-auto overscroll-contain rounded-[6px] border border-[var(--live-hairline)] bg-[var(--live-soft)]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
          >
            <ol className="space-y-0.5 p-1">
              {transcript.map((line, index) => {
                const latest = index === transcript.length - 1;
                return (
                  <li
                    key={line.id}
                    className="flex gap-3 rounded-[5px] px-2 py-1.5 transition-colors hover:bg-[var(--live-hover)]"
                  >
                    <span className="mt-[3px] w-9 shrink-0 text-[10.5px] leading-[1.5] tracking-[0.02em] text-[var(--live-faint)]">
                      {line.time}
                    </span>
                    <p
                      className={`min-w-0 flex-1 break-words text-[14px] leading-[1.65] ${
                        latest
                          ? "text-[var(--live-ink)]"
                          : "text-[var(--live-muted)]"
                      }`}
                    >
                      {line.text}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </section>

      {/* Structure & save ------------------------------------------------- */}
      <section className="mt-6 border-t border-[var(--live-hairline)] pt-5">
        {structured && isStale ? (
          <div className="mb-3 flex items-start gap-2.5 rounded-[8px] bg-[var(--live-card)] px-3.5 py-3 ring-1 ring-[var(--live-accent)]/15">
            <MuseIcon className="mt-0.5 h-3.5 w-5 shrink-0 text-[var(--live-accent-light)]" />
            <p className="text-[12px] leading-relaxed text-[var(--live-card-ink)]">
              New lines or notes arrived after your outline was saved. Update it
              to keep everything together.
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <button
            type="button"
            onClick={onStructure}
            disabled={!canStructure}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[6px] bg-[var(--live-accent)] px-3.5 text-[12.5px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-35"
          >
            <MuseIcon className="h-3.5 w-5" />
            {structureLabel}
          </button>
          <p className="min-w-[170px] flex-1 text-[11.5px] leading-[1.5] text-[var(--live-faint)]">
            Turns the transcript into a saved outline with headings, key
            points and scriptures.
          </p>
        </div>

        {structured && !isStale ? (
          <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[var(--live-faint)]">
            <Check className="size-3.5 text-[var(--live-success)]" />
            Outline saved{autoOutlineReady ? " automatically" : ""} on this
            device · {structured.createdLabel}
          </p>
        ) : null}
      </section>
    </>
  );
}

/* My notes: two subpages — Writing and Saved (iPhone Files style) -------- */

type NotesSubpage = "write" | "saved";

function splitNotePreview(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return { title: lines[0] ?? "", preview: lines.slice(1).join(" ") };
}

export function MyNotesPage({
  personalNotes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: {
  personalNotes: PersonalNote[];
  onAddNote: (text: string) => void;
  onUpdateNote: (id: number, text: string) => void;
  onDeleteNote: (id: number) => void;
}) {
  const [subpage, setSubpage] = useState<NotesSubpage>("saved");
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [flash, setFlash] = useState<string | null>(null);
  const draftRef = useAutoResize(draft);

  const editingNote =
    editingId === null
      ? null
      : personalNotes.find((note) => note.id === editingId) ?? null;
  const savedNotes = [...personalNotes].reverse();
  const query = search.trim().toLowerCase();
  const filtered = query
    ? savedNotes.filter((note) =>
        `${note.text} ${note.time}`.toLowerCase().includes(query),
      )
    : savedNotes;
  const ready =
    draft.trim().length > 0 &&
    (!editingNote || draft.trim() !== editingNote.text.trim());

  // If the note being edited disappears (for example the room is cleared),
  // drop back to a fresh draft so it can't be saved back as a new note.
  useEffect(() => {
    if (editingId === null) return;
    if (personalNotes.some((note) => note.id === editingId)) return;
    setEditingId(null);
    setDraft("");
  }, [editingId, personalNotes]);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 2600);
    return () => window.clearTimeout(timer);
  }, [flash]);

  const startNewNote = () => {
    setEditingId(null);
    setDraft("");
    setFlash(null);
    setSubpage("write");
  };

  const openNote = (note: PersonalNote) => {
    setEditingId(note.id);
    setDraft(note.text);
    setSearch("");
    setFlash(null);
    setSubpage("write");
  };

  const saveNote = () => {
    const text = draft.trim();
    if (!text) return;
    if (editingNote) {
      if (text === editingNote.text.trim()) return;
      onUpdateNote(editingNote.id, text);
      setFlash("Note updated");
    } else {
      onAddNote(text);
      setFlash("Note saved");
    }
    setDraft("");
    setEditingId(null);
    setSearch("");
    setSubpage("saved");
  };

  const deleteNote = (id: number) => {
    onDeleteNote(id);
    if (editingId === id) {
      setEditingId(null);
      setDraft("");
    }
  };

  const segmentClass = (active: boolean) =>
    `flex h-9 items-center justify-center gap-1.5 rounded-[8px] px-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] ${
      active
        ? "bg-[var(--live-surface)] text-[var(--live-ink)] shadow-sm ring-1 ring-[var(--live-hairline)]"
        : "text-[var(--live-faint)] hover:text-[var(--live-muted)]"
    }`;

  return (
    <div className="flex flex-1 flex-col">
      <header className="pb-3 pt-5">
        <div className="flex min-w-0 items-end justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-white text-[#4b5563] shadow-[0_1px_3px_rgba(15,23,42,0.18)] ring-1 ring-black/5">
              <NoteMark className="size-7" />
            </span>
            <h1 className="truncate text-[30px] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--live-ink)]">
              My notes
            </h1>
          </div>
          <span className="shrink-0 pb-1 text-[11px] text-[var(--live-faint)]">
            {personalNotes.length > 0
              ? `${personalNotes.length} ${
                  personalNotes.length === 1 ? "note" : "notes"
                } · saved on this device`
              : "Private to you"}
          </span>
        </div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--live-faint)]">
          Write a note or browse everything saved on this device.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="My notes pages"
        className="grid grid-cols-2 gap-0.5 rounded-[10px] bg-[var(--live-soft)] p-[3px]"
      >
        <button
          type="button"
          role="tab"
          id="mynotes-tab-write"
          aria-selected={subpage === "write"}
          aria-controls="mynotes-panel"
          onClick={() => setSubpage("write")}
          className={segmentClass(subpage === "write")}
        >
          <NoteMark className="size-[17px] shrink-0" />
          Write note
        </button>
        <button
          type="button"
          role="tab"
          id="mynotes-tab-saved"
          aria-selected={subpage === "saved"}
          aria-controls="mynotes-panel"
          onClick={() => setSubpage("saved")}
          className={segmentClass(subpage === "saved")}
        >
          <NoteMark className="size-[17px] shrink-0" />
          Saved
          <span className="min-w-[18px] rounded-full bg-[var(--live-chip)] px-1.5 py-px text-center text-[10.5px] font-semibold leading-[1.5] text-[var(--live-muted)]">
            {personalNotes.length}
          </span>
        </button>
      </div>

      <div
        key={subpage}
        id="mynotes-panel"
        role="tabpanel"
        aria-labelledby={`mynotes-tab-${subpage}`}
        className="flex flex-1 flex-col"
        style={{ animation: "live-panel-in 200ms ease-out" }}
      >
        {subpage === "write" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              saveNote();
            }}
            className="flex flex-1 flex-col pt-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                {editingNote ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setDraft("");
                      setSubpage("saved");
                    }}
                    aria-label="Back to saved notes"
                    className="flex size-8 shrink-0 items-center justify-center rounded-[7px] text-[var(--live-accent-light)] transition-colors hover:bg-[var(--live-hover-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                ) : null}
                <div className="min-w-0">
                  <h2 className="truncate text-[17px] font-bold tracking-[-0.015em] text-[var(--live-ink)]">
                    {editingNote ? "Edit note" : "Write a note"}
                  </h2>
                  <p className="mt-0.5 truncate text-[11.5px] text-[var(--live-faint)]">
                    {editingNote
                      ? `Saved at ${editingNote.time}`
                      : "Stays on this device for this room"}
                  </p>
                </div>
              </div>
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--live-soft)] px-2 py-1 text-[10.5px] font-medium text-[var(--live-faint)]">
                <Lock className="size-3" /> Private
              </span>
            </div>

            <div className="mt-3 overflow-hidden rounded-[14px] bg-[var(--live-surface)] ring-1 ring-[var(--live-hairline)] transition-shadow focus-within:ring-2 focus-within:ring-[var(--live-accent-ring)]">
              <textarea
                ref={draftRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    (event.metaKey || event.ctrlKey)
                  ) {
                    event.preventDefault();
                    saveNote();
                  }
                }}
                rows={7}
                placeholder="What stands out to you?"
                aria-label="Note text"
                className="block max-h-[46vh] min-h-[200px] w-full resize-none bg-transparent px-4 py-4 text-[16px] leading-[1.65] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)]"
              />
              <div className="flex items-center justify-between gap-3 border-t border-[var(--live-hairline)] px-4 py-2">
                <span className="text-[11px] tabular-nums text-[var(--live-faint)]">
                  {draft.trim().length > 0
                    ? `${draft.trim().length} ${
                        draft.trim().length === 1 ? "character" : "characters"
                      }`
                    : "Empty note"}
                </span>
                <span className="text-[11px] text-[var(--live-faint)]">
                  ⌘/Ctrl + Enter to save
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              {editingNote ? (
                <button
                  type="button"
                  onClick={() => deleteNote(editingNote.id)}
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-semibold text-[var(--live-danger)] transition-colors hover:bg-[var(--live-danger-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
                >
                  <Trash2 className="size-4" />
                  Delete
                </button>
              ) : null}
              <button
                type="submit"
                disabled={!ready}
                className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] text-[14px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] ${
                  ready
                    ? "bg-[var(--live-accent)] text-white shadow-[var(--live-float-shadow)] hover:bg-[var(--live-accent-strong)]"
                    : "cursor-not-allowed bg-[var(--live-soft)] text-[var(--live-faint)]"
                }`}
              >
                <Check className="size-4" />
                {editingNote ? "Save changes" : "Save note"}
              </button>
            </div>

            <p className="mt-2.5 text-center text-[11px] leading-relaxed text-[var(--live-faint)]">
              Notes stay on this device and are included when you structure
              this service.
            </p>
          </form>
        ) : (
          <div className="flex flex-1 flex-col pt-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--live-ink)]">
                  Saved
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[var(--live-faint)]">
                  <Lock className="size-3 shrink-0" />
                  On this device ·{" "}
                  {personalNotes.length === 1
                    ? "1 note"
                    : `${personalNotes.length} notes`}
                </p>
              </div>
              <button
                type="button"
                onClick={startNewNote}
                aria-label="Write a new note"
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--live-accent)] px-3.5 text-[12.5px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
              >
                <SquarePen className="size-3.5" />
                New
              </button>
            </div>

            {flash ? (
              <div
                role="status"
                className="mt-3 flex items-center gap-2 rounded-[10px] bg-[var(--live-soft)] px-3 py-2 text-[12.5px] font-medium text-[var(--live-ink)] ring-1 ring-[var(--live-hairline)]"
                style={{ animation: "live-panel-in 180ms ease-out" }}
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--live-success)]/15 text-[var(--live-success)]">
                  <Check className="size-3.5" />
                </span>
                {flash}
              </div>
            ) : null}

            <label className="relative mt-3 block">
              <span className="sr-only">Search saved notes</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--live-faint)]"
              />
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search"
                className="h-10 w-full rounded-[10px] bg-[var(--live-soft)] pl-9 pr-9 text-[16px] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)] focus:ring-2 focus:ring-[var(--live-accent-ring)]"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--live-faint)] transition-colors hover:bg-[var(--live-hover-strong)] hover:text-[var(--live-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </label>

            {personalNotes.length === 0 ? (
              <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-[14px] border border-dashed border-[var(--live-dash)] px-6 py-12 text-center">
                <span className="flex size-16 items-center justify-center rounded-[16px] bg-white text-[#4b5563] shadow-[0_1px_3px_rgba(15,23,42,0.18)] ring-1 ring-black/5">
                  <NoteMark className="size-11" />
                </span>
                <h3 className="mt-4 text-[16px] font-bold text-[var(--live-ink)]">
                  No notes yet
                </h3>
                <p className="mt-1 max-w-[230px] text-[12.5px] leading-relaxed text-[var(--live-faint)]">
                  Tap below to write your first note for this service.
                </p>
                <button
                  type="button"
                  onClick={startNewNote}
                  className="mt-4 flex h-10 items-center gap-2 rounded-full bg-[var(--live-accent)] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
                >
                  <SquarePen className="size-4" />
                  Write a note
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="mt-4 flex flex-col items-center justify-center rounded-[14px] bg-[var(--live-surface)] px-6 py-10 text-center ring-1 ring-[var(--live-hairline)]">
                <Search
                  aria-hidden="true"
                  className="size-6 text-[var(--live-faint)]"
                />
                <h3 className="mt-2 max-w-full break-words text-[14px] font-semibold text-[var(--live-ink)]">
                  No results for “{search.trim()}”
                </h3>
                <p className="mt-1 max-w-[230px] text-[12px] leading-relaxed text-[var(--live-faint)]">
                  Try a different word or clear the search.
                </p>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-3 rounded-full bg-[var(--live-soft)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--live-ink)] transition-colors hover:bg-[var(--live-hover-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <section className="mt-4">
                <div className="flex items-center justify-between px-1 pb-1.5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--live-faint)]">
                    {query ? "Search results" : "This service"}
                  </h3>
                  <span className="text-[11px] tabular-nums text-[var(--live-faint)]">
                    {filtered.length}{" "}
                    {filtered.length === 1 ? "note" : "notes"}
                  </span>
                </div>
                <ul className="overflow-hidden rounded-[12px] bg-[var(--live-surface)] ring-1 ring-[var(--live-hairline)]">
                  {filtered.map((note) => {
                    const { title, preview } = splitNotePreview(note.text);
                    return (
                      <li
                        key={note.id}
                        className="group relative flex items-center transition-colors before:absolute before:left-[60px] before:right-0 before:top-0 before:h-px before:bg-[var(--live-hairline)] before:content-[''] first:before:hidden hover:bg-[var(--live-hover)] active:bg-[var(--live-hover-strong)]"
                      >
                        <button
                          type="button"
                          onClick={() => openNote(note)}
                          aria-label={`Edit note: ${title}`}
                          className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-3 pr-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--live-accent-ring)]"
                        >
                          <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-[9px] bg-white text-[#4b5563] shadow-[0_1px_2px_rgba(15,23,42,0.18)] ring-1 ring-black/5"
                          >
                            <NoteMark className="size-7" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 break-words text-[15px] font-semibold leading-[1.35] text-[var(--live-ink)]">
                              {title || "Untitled note"}
                            </span>
                            <span className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-[1.4] text-[var(--live-faint)]">
                              {preview ? (
                                <span className="truncate">{preview}</span>
                              ) : null}
                              {preview ? (
                                <span
                                  aria-hidden="true"
                                  className="shrink-0 opacity-60"
                                >
                                  ·
                                </span>
                              ) : null}
                              <span className="shrink-0 tabular-nums">
                                {note.time}
                              </span>
                            </span>
                          </span>
                          <ChevronRight
                            aria-hidden="true"
                            className="size-4 shrink-0 text-[var(--live-faint)] opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:opacity-80"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNote(note.id)}
                          aria-label={`Delete note: ${title}`}
                          className="mr-1.5 flex size-9 shrink-0 items-center justify-center rounded-[8px] text-[var(--live-faint)] opacity-60 transition-colors hover:bg-[var(--live-danger-bg)] hover:text-[var(--live-danger)] hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-[var(--live-faint)]">
                  <NoteMark className="size-3.5 shrink-0" />
                  Stored locally on this device
                </p>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* Auto-growing textarea --------------------------------------------------- */

function useAutoResize(value: string) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [value]);
  return ref;
}

/* Structured outline ------------------------------------------------------ */

function OutlineBody({
  structured,
  isStale,
  onStructure,
  onDownload,
}: {
  structured: StructuredNotes;
  isStale: boolean;
  onStructure: () => void;
  onDownload: () => void;
}) {
  return (
    <div className="pt-5">
      {isStale ? (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-[8px] bg-[var(--live-card)] px-3.5 py-2.5 ring-1 ring-[var(--live-accent)]/15">
          <p className="flex items-start gap-2 text-[12px] leading-snug text-[var(--live-card-ink)]">
            <MuseIcon className="mt-0.5 h-3.5 w-5 shrink-0 text-[var(--live-accent-light)]" />
            New lines or notes came in after this outline was saved.
          </p>
          <button
            type="button"
            onClick={onStructure}
            className="inline-flex h-8 shrink-0 items-center rounded-[5px] bg-[var(--live-accent)] px-3 text-[11.5px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
          >
            Update
          </button>
        </div>
      ) : null}

      {structured.bigIdea ? (
        <div className="flex gap-2.5 rounded-[8px] bg-[var(--live-card)] px-3.5 py-3 ring-1 ring-[var(--live-accent)]/15">
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-[var(--live-accent)]/20 text-[var(--live-accent-light)]">
            <Lightbulb className="size-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--live-accent-light)]">
              Big idea
            </p>
            <p className="mt-1 text-[14px] leading-[1.65] text-[var(--live-card-body)]">
              {structured.bigIdea}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-7 space-y-7">
        {structured.sections.map((section, index) => (
          <OutlineSection key={section.id} section={section} index={index} />
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-t border-[var(--live-hairline)] pt-5">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-[6px] bg-[var(--live-accent)] px-3.5 text-[12.5px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
        >
          <Download className="size-3.5" />
          Download .md
        </button>
        <p className="flex items-center gap-1.5 text-[11px] text-[var(--live-faint)]">
          <Check className="size-3.5 text-[var(--live-success)]" />
          Saved on this device · {structured.createdLabel}
        </p>
      </div>
    </div>
  );
}

function OutlineSection({
  section,
  index,
}: {
  section: StructuredSection;
  index: number;
}) {
  return (
    <section>
      <div className="flex items-baseline gap-2">
        <span className="w-4 shrink-0 text-[10.5px] font-bold tracking-[0.04em] text-[var(--live-faint)]">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h2 className="text-[19px] font-bold leading-snug tracking-[-0.015em] text-[var(--live-ink)]">
          {section.heading}
        </h2>
      </div>

      {section.points.length > 0 ? (
        <ul className="mt-2.5 space-y-1.5 pl-[26px]">
          {section.points.map((point, pointIndex) => (
            <li
              key={pointIndex}
              className="relative text-[14px] leading-[1.68] text-[var(--live-muted)] before:absolute before:-left-3 before:top-[9px] before:size-[5px] before:rounded-full before:bg-[var(--live-subtle)]"
            >
              {point}
            </li>
          ))}
        </ul>
      ) : null}

      {section.scriptures.length > 0 ? (
        <div className="mt-3 space-y-3 pl-[26px]">
          {section.scriptures.map((scripture, scriptureIndex) => (
            <blockquote
              key={`${scripture.reference}-${scriptureIndex}`}
              className="border-l-[3px] border-[var(--live-subtle)]/50 pl-3.5"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <BookOpen className="size-3.5 shrink-0 text-[var(--live-faint)]" />
                <span className="text-[12px] font-bold text-[var(--live-ink)]">
                  {scripture.reference}
                </span>
                {scripture.translation ? (
                  <span className="rounded-[4px] bg-[var(--live-chip)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--live-subtle)]">
                    {scripture.translation}
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[var(--live-muted)]">
                {scripture.text}
              </p>
            </blockquote>
          ))}
        </div>
      ) : null}

      {section.personalNotes.length > 0 ? (
        <div className="mt-3 space-y-2 pl-[26px]">
          {section.personalNotes.map((note) => (
            <div
              key={note.id}
              className="flex gap-2.5 rounded-[6px] bg-[var(--live-card)] px-3 py-2.5 ring-1 ring-[var(--live-accent)]/15"
            >
              <NoteMark className="mt-0.5 size-4 shrink-0 text-[var(--live-accent-light)]" />
              <div className="min-w-0">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[var(--live-accent-light)]">
                  From your notes
                  <span className="font-medium normal-case tracking-normal text-[var(--live-faint)]">
                    {" "}
                    · {note.time}
                  </span>
                </p>
                <p className="mt-1 text-[13.5px] leading-[1.6] text-[var(--live-ink)]">
                  {note.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}


/* Muse mark (Meta Muse mark, inherits currentColor) ----------------------- */

export function MuseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 174"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M63.043 0c9.243 0 15.854 7.218 15.854 18.542c0 11.322-1.826 21.536-4.854 43.22c-2.172 15.192-5.895 38.387-7.448 48.031c2.982-5.702 9.969-19.029 11.208-21.531c14.635-29.536 29.887-55.921 34.282-62.907c5.829-9.328 10.955-13.063 18.885-13.063c4.119 0 9.02 2.08 11.448 4.854c3.293 3.765 3.98 9.834 3.865 16.448c-.172 10.146-1.488 26.324-3.292 44.355c-.803 8.028-2.352 24.414-3.396 35.407c9.369-16.761 26.707-47.59 33.699-58.355c6.094-9.384 12.221-15.427 20.458-15.428c7.107 0 15.866 5.023 15.344 18.376c-.767 19.708-3.61 62.633-4.906 81.897c8.718-12.69 20.165-31.472 24.459-38.532c4.34-7.14 8.794-12.909 15.552-13.105c6.935-.2 11.58 4.514 11.792 11.792c.21 7.28-4.128 15.467-9.886 24.761c-6.248 10.086-13.241 20.88-21.75 30.959c-8.508 10.077-16.328 17.74-28.26 17.74c-10.688 0-18.208-7.103-18.73-20.105c-.272-6.813 1.017-21.465 1.99-32.917c1.125-13.26 2.486-26.064 3.437-34.532c-9.394 17.202-29.166 53.221-38.063 67.282c-8.706 13.757-12.947 18.603-22.136 18.605c-9.191 0-13.224-6.62-13.354-16.584c-.147-10.806 7.97-75.694 10.719-97.313c-4.456 9.535-15.41 32.944-22.282 46.865c-6.647 13.47-17.795 36.747-25.885 50.157c-5.83 9.66-12.377 16.874-22.084 16.875c-9.708 0-15.188-6.526-15.188-17.021s3.039-27.98 6.303-49.668a1998 1998 0 0 1 5.593-34.052c1.539-8.776 4.211-24.216 5.854-33.698c-7.465 11.625-20.901 32.55-24.99 38.854c-4.545 7.012-8.625 12.124-15.385 12.125C4.436 88.334 0 82.512 0 75.751s3.439-11.973 9.02-21.146c7.17-11.788 20.056-27.856 27.116-36.292C44.456 8.37 52.772 0 63.043 0" />
    </svg>
  );
}

/**
 * Notes mark: a rounded hexagon containing three stacked pages. Used wherever
 * a note is represented across Lite Room.
 */
export function NoteMark({
  className,
  strokeWidth = 2.6,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const pages = [
    { x: 32, y: 7.5 },
    { x: 23.5, y: 16.25 },
    { x: 15, y: 25 },
  ];
  const page = (index: number) => (
    <rect
      key={index}
      x={0}
      y={0}
      width={17}
      height={23.5}
      rx={3.6}
      transform={`matrix(1 0.42 0 1 ${pages[index].x} ${pages[index].y})`}
    />
  );

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <mask
          id={`${uid}-back`}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="64"
          height="64"
        >
          <rect width="64" height="64" fill="white" />
          <g
            fill="black"
            stroke="black"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          >
            {page(1)}
            {page(2)}
          </g>
        </mask>
        <mask
          id={`${uid}-middle`}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="64"
          height="64"
        >
          <rect width="64" height="64" fill="white" />
          <g
            fill="black"
            stroke="black"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          >
            {page(2)}
          </g>
        </mask>
      </defs>
      <path
        d="M36.36 6.44 L47.64 12.76 Q52 15.2 52 20.2 L52 43.8 Q52 48.8 47.64 51.24 L36.36 57.56 Q32 60 27.64 57.56 L16.36 51.24 Q12 48.8 12 43.8 L12 20.2 Q12 15.2 16.36 12.76 L27.64 6.44 Q32 4 36.36 6.44 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      >
        <g mask={`url(#${uid}-back)`}>{page(0)}</g>
        <g mask={`url(#${uid}-middle)`}>{page(1)}</g>
        {page(2)}
      </g>
    </svg>
  );
}
