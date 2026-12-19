"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUp,
  AudioLines,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Download,
  GripVertical,
  Hash,
  Lightbulb,
  ListTree,
  NotebookText,
  PencilLine,
  Plus,
  Radio,
  Trash2,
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
  personalNotes: PersonalNote[];
  structured: StructuredNotes | null;
  view: "live" | "outline";
  onViewChange: (view: "live" | "outline") => void;
  isStale: boolean;
  autoOutlineReady: boolean;
  canStructure: boolean;
  onStructure: () => void;
  onDownloadStructured: () => void;
  onAddNote: (text: string) => void;
  onUpdateNote: (id: number, text: string) => void;
  onDeleteNote: (id: number) => void;
};

export function NotesDocument({
  roomCode,
  connected,
  serviceDate,
  title,
  onTitleChange,
  transcript,
  personalNotes,
  structured,
  view,
  onViewChange,
  isStale,
  autoOutlineReady,
  canStructure,
  onStructure,
  onDownloadStructured,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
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
          personalNotes={personalNotes}
          onAddNote={onAddNote}
          onUpdateNote={onUpdateNote}
          onDeleteNote={onDeleteNote}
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
    <header className="pt-5">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-[10px] bg-[var(--live-surface)] ring-1 ring-[var(--live-hairline)]">
          {showOutline ? (
            <MuseIcon className="h-5 w-7 text-[var(--live-accent-light)]" />
          ) : (
            <NotebookText className="size-5 text-[var(--live-accent-light)]" />
          )}
        </span>
        <span className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--live-faint)]">
          {showOutline ? "Saved outline" : "Live notes"}
        </span>
      </div>

      <input
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        aria-label="Note title"
        placeholder="Untitled notes"
        maxLength={80}
        className="mt-3 w-full bg-transparent text-[32px] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)]"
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
  personalNotes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  structured,
  isStale,
  autoOutlineReady,
  canStructure,
  onStructure,
}: {
  transcript: TranscriptLine[];
  personalNotes: PersonalNote[];
  onAddNote: (text: string) => void;
  onUpdateNote: (id: number, text: string) => void;
  onDeleteNote: (id: number) => void;
  structured: StructuredNotes | null;
  isStale: boolean;
  autoOutlineReady: boolean;
  canStructure: boolean;
  onStructure: () => void;
}) {
  const [showAllTranscript, setShowAllTranscript] = useState(false);
  const collapsedCount = 5;
  const hiddenTranscriptLines = Math.max(
    0,
    transcript.length - collapsedCount,
  );
  const visibleTranscript =
    showAllTranscript || hiddenTranscriptLines === 0
      ? transcript
      : transcript.slice(-collapsedCount);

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
          <div className="mt-2.5 flex items-center gap-2.5 rounded-[6px] border border-dashed border-[var(--live-dash)] px-3 py-3">
            <AudioLines className="size-4 shrink-0 text-[var(--live-faint)]" />
            <p className="text-[13px] leading-relaxed text-[var(--live-faint)]">
              The pastor&apos;s words will appear here as they speak.
            </p>
          </div>
        ) : (
          <div className="mt-1.5">
            {hiddenTranscriptLines > 0 ? (
              <button
                type="button"
                onClick={() => setShowAllTranscript((value) => !value)}
                aria-expanded={showAllTranscript}
                className="flex items-center gap-1 rounded-[5px] px-2 py-1 text-[11.5px] font-medium text-[var(--live-faint)] transition-colors hover:bg-[var(--live-hover)] hover:text-[var(--live-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
              >
                <ChevronRight
                  className={`size-3.5 transition-transform duration-150 ${
                    showAllTranscript ? "rotate-90" : ""
                  }`}
                />
                {showAllTranscript
                  ? "Hide earlier lines"
                  : `Show ${hiddenTranscriptLines} earlier ${
                      hiddenTranscriptLines === 1 ? "line" : "lines"
                    }`}
              </button>
            ) : null}
            <ol className="space-y-0.5 py-1">
              {visibleTranscript.map((line, index) => {
                const latest = index === visibleTranscript.length - 1;
                return (
                  <li
                    key={line.id}
                    className="flex gap-3 rounded-[5px] px-2 py-1.5 transition-colors hover:bg-[var(--live-hover)]"
                  >
                    <span className="mt-[3px] w-9 shrink-0 text-[10.5px] leading-[1.5] tracking-[0.02em] text-[var(--live-faint)]">
                      {line.time}
                    </span>
                    <p
                      className={`text-[14px] leading-[1.65] ${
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

      {/* Personal notes --------------------------------------------------- */}
      <section className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-bold tracking-[-0.015em] text-[var(--live-ink)]">
            My notes
          </h2>
          <span className="text-[11px] text-[var(--live-faint)]">
            {personalNotes.length > 0
              ? `${personalNotes.length} ${personalNotes.length === 1 ? "note" : "notes"} · saved on this device`
              : "Private to you"}
          </span>
        </div>

        {personalNotes.length === 0 ? (
          <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--live-faint)]">
            Capture what stands out as you listen. Notes stay on this device.
          </p>
        ) : (
          <ul className="mt-1 space-y-0.5">
            {personalNotes.map((note) => (
              <NoteBlock
                key={note.id}
                note={note}
                onUpdate={onUpdateNote}
                onDelete={onDeleteNote}
              />
            ))}
          </ul>
        )}

        <NoteComposer onAdd={onAddNote} />
        <p className="mt-1.5 px-2 text-[10.5px] text-[var(--live-faint)]">
          Enter to save · Shift + Enter for a new line
        </p>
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
            Turns the transcript{personalNotes.length > 0 ? " and your notes" : ""}{" "}
            into a saved outline with headings, key points and scriptures.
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

/* Note composer & editable block ----------------------------------------- */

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

function NoteComposer({ onAdd }: { onAdd: (text: string) => void }) {
  const [draft, setDraft] = useState("");
  const ref = useAutoResize(draft);
  const ready = draft.trim().length > 0;

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    onAdd(text);
    setDraft("");
    ref.current?.focus();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="mt-2 flex items-start gap-1 rounded-[6px] bg-[var(--live-soft)]/70 px-2 py-1.5 ring-1 ring-transparent transition-shadow focus-within:bg-[var(--live-soft)] focus-within:ring-[var(--live-accent)]/45"
    >
      <span className="mt-[10px] flex size-4 shrink-0 items-center justify-center text-[var(--live-faint)]">
        <Plus className="size-4" />
      </span>
      <textarea
        ref={ref}
        rows={1}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            submit();
          }
        }}
        placeholder="Write a personal note…"
        aria-label="Write a personal note"
        className="max-h-32 min-h-[38px] flex-1 resize-none bg-transparent px-1 py-[7px] text-[16px] leading-[1.5] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)]"
      />
      <button
        type="submit"
        disabled={!ready}
        aria-label="Add note"
        className={`mt-[3px] flex size-8 shrink-0 items-center justify-center rounded-[5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] ${
          ready
            ? "bg-[var(--live-accent)] text-white hover:bg-[var(--live-accent-strong)]"
            : "cursor-default text-[var(--live-faint)]"
        }`}
      >
        <ArrowUp className="size-4" />
      </button>
    </form>
  );
}

function NoteBlock({
  note,
  onUpdate,
  onDelete,
}: {
  note: PersonalNote;
  onUpdate: (id: number, text: string) => void;
  onDelete: (id: number) => void;
}) {
  const ref = useAutoResize(note.text);

  return (
    <li className="group relative flex items-start gap-1 rounded-[6px] px-1 py-1 transition-colors hover:bg-[var(--live-hover)] focus-within:bg-[var(--live-hover)]">
      <span
        aria-hidden="true"
        className="mt-[8px] flex size-4 shrink-0 items-center justify-center text-[var(--live-faint)] opacity-30 transition-opacity group-hover:opacity-70 group-focus-within:opacity-70"
      >
        <GripVertical className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <textarea
          ref={ref}
          rows={1}
          value={note.text}
          aria-label="Personal note"
          onChange={(event) => onUpdate(note.id, event.target.value)}
          onBlur={(event) => {
            if (!event.target.value.trim()) onDelete(note.id);
          }}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.currentTarget.blur();
            }
            if (event.key === "Escape") event.currentTarget.blur();
          }}
          className="block w-full resize-none overflow-hidden bg-transparent px-1 py-1 text-[16px] leading-[1.5] text-[var(--live-ink)] outline-none"
        />
        <span className="mt-0.5 block px-1 text-[10.5px] tracking-[0.02em] text-[var(--live-faint)]">
          {note.time}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onDelete(note.id)}
        aria-label="Delete note"
        className="-mr-0.5 mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[5px] text-[var(--live-faint)] opacity-55 transition hover:bg-[var(--live-hover-strong)] hover:text-[var(--live-ink)] hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
      >
        <Trash2 className="size-3.5" />
      </button>
    </li>
  );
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
              <NotebookText className="mt-0.5 size-4 shrink-0 text-[var(--live-accent-light)]" />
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

function MuseIcon({ className }: { className?: string }) {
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
