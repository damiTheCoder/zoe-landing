"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  AudioLines,
  BookOpen,
  CheckCircle2,
  Download,
  GripVertical,
  Lightbulb,
  NotebookPen,
  PencilLine,
  Sparkles,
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
  const transcriptRef = useRef<HTMLDivElement | null>(null);
  const showOutline = view === "outline" && structured !== null;

  useEffect(() => {
    if (showOutline) return;
    const element = transcriptRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [transcript.length, showOutline]);

  return (
    <article className="rounded-[28px] bg-[var(--live-surface)] p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--live-soft)] text-[var(--live-accent-light)] ring-1 ring-white/[0.05]">
            {showOutline ? (
              <Sparkles className="size-4" />
            ) : (
              <NotebookPen className="size-4" />
            )}
          </span>
          <span className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--live-subtle)]">
            {showOutline ? "Saved outline" : `Room ${roomCode}`}
          </span>
        </div>

        {structured ? (
          showOutline ? (
            <button
              type="button"
              onClick={() => onViewChange("live")}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[var(--live-soft)] px-3 text-[11px] font-bold text-[var(--live-muted)] transition-colors hover:bg-[#232838] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
            >
              <PencilLine className="size-3.5" />
              Live
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onViewChange("outline")}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] ${
                autoOutlineReady && !isStale
                  ? "bg-[var(--live-accent)]/15 text-[var(--live-accent-light)] hover:bg-[var(--live-accent)]/25"
                  : "bg-[var(--live-soft)] text-[var(--live-muted)] hover:bg-[#232838] hover:text-white"
              }`}
            >
              <Sparkles className="size-3.5" />
              {autoOutlineReady && !isStale ? "Outline ready" : "Outline"}
            </button>
          )
        ) : null}
      </div>

      {showOutline && structured ? (
        <OutlineDocument
          structured={structured}
          isStale={isStale}
          onStructure={onStructure}
          onDownload={onDownloadStructured}
        />
      ) : (
        <LiveDocument
          connected={connected}
          title={title}
          onTitleChange={onTitleChange}
          transcript={transcript}
          transcriptRef={transcriptRef}
          personalNotes={personalNotes}
          onAddNote={onAddNote}
          onUpdateNote={onUpdateNote}
          onDeleteNote={onDeleteNote}
          structured={structured}
          isStale={isStale}
          canStructure={canStructure}
          onStructure={onStructure}
        />
      )}
    </article>
  );
}

/* Live document ----------------------------------------------------------- */

function LiveDocument({
  connected,
  title,
  onTitleChange,
  transcript,
  transcriptRef,
  personalNotes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  structured,
  isStale,
  canStructure,
  onStructure,
}: {
  connected: boolean;
  title: string;
  onTitleChange: (value: string) => void;
  transcript: TranscriptLine[];
  transcriptRef: React.RefObject<HTMLDivElement | null>;
  personalNotes: PersonalNote[];
  onAddNote: (text: string) => void;
  onUpdateNote: (id: number, text: string) => void;
  onDeleteNote: (id: number) => void;
  structured: StructuredNotes | null;
  isStale: boolean;
  canStructure: boolean;
  onStructure: () => void;
}) {
  return (
    <>
      <input
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        aria-label="Note title"
        placeholder="Untitled notes"
        maxLength={80}
        className="mt-4 w-full bg-transparent text-[31px] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)]"
      />

      <div className="mt-2 flex items-center gap-2 text-[11px] text-[var(--live-subtle)]">
        <span className="relative flex size-1.5">
          {connected ? (
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-50" />
          ) : null}
          <span
            className={`relative inline-flex size-1.5 rounded-full ${
              connected ? "bg-emerald-400" : "bg-amber-400"
            }`}
          />
        </span>
        <span className="font-medium">
          {connected ? "Listening live" : "Connecting"}
        </span>
        <span className="text-[var(--live-faint)]">·</span>
        <span>
          {transcript.length === 0
            ? "Waiting for the sermon"
            : `${transcript.length} ${transcript.length === 1 ? "line" : "lines"}`}
        </span>
      </div>

      {/* Live transcript -------------------------------------------------- */}
      <section className="mt-5 border-t border-white/[0.06] pt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-[13.5px] font-bold tracking-[-0.01em] text-[var(--live-ink)]">
            <AudioLines className="size-4 text-[var(--live-accent-light)]" />
            Live transcript
          </h2>
          <span className="text-[10.5px] text-[var(--live-faint)]">
            {transcript.length === 0
              ? "Waiting"
              : `${transcript.length} ${transcript.length === 1 ? "line" : "lines"}`}
          </span>
        </div>

        {transcript.length === 0 ? (
          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[var(--live-soft)] px-4 py-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--live-surface)] text-[var(--live-subtle)]">
              <AudioLines className="size-4" />
            </span>
            <p className="text-[12.5px] leading-relaxed text-[var(--live-faint)]">
              The pastor&apos;s words will appear here as they speak.
            </p>
          </div>
        ) : (
          <div
            ref={transcriptRef}
            className="mt-3 max-h-[37vh] overflow-y-auto pr-1"
          >
            <ol className="space-y-3">
              {transcript.map((line) => (
                <li key={line.id} className="flex gap-3">
                  <span className="mt-[3px] w-9 shrink-0 text-[10px] tracking-[0.02em] text-[var(--live-faint)]">
                    {line.time}
                  </span>
                  <p className="text-[13.5px] leading-[1.65] text-[var(--live-muted)]">
                    {line.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      {/* Personal notes --------------------------------------------------- */}
      <section className="mt-5 border-t border-white/[0.06] pt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-[13.5px] font-bold tracking-[-0.01em] text-[var(--live-ink)]">
            <NotebookPen className="size-4 text-[var(--live-accent-light)]" />
            My notes
          </h2>
          <span className="text-[10.5px] text-[var(--live-faint)]">
            {personalNotes.length > 0
              ? `${personalNotes.length} saved`
              : "Private to you"}
          </span>
        </div>

        {personalNotes.length === 0 ? (
          <p className="mt-2 text-[12px] leading-relaxed text-[var(--live-faint)]">
            Capture what stands out as you listen. Your notes are saved on this
            device.
          </p>
        ) : (
          <ul className="mt-2.5 -mx-1.5 space-y-0.5">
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
      </section>

      {/* Structure & save ------------------------------------------------- */}
      <section className="mt-5 border-t border-white/[0.06] pt-5">
        {structured && isStale ? (
          <div className="mb-3 flex items-start gap-2.5 rounded-2xl bg-[#141a36] p-3.5">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-[var(--live-accent-light)]" />
            <p className="text-[11.5px] leading-relaxed text-[#b9c6ff]">
              New lines or notes arrived after your outline was saved. Update it
              to keep everything together.
            </p>
          </div>
        ) : null}
        <button
          type="button"
          onClick={onStructure}
          disabled={!canStructure}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--live-accent)] text-[13px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Sparkles className="size-4" />
          {structured
            ? isStale
              ? "Update outline & save"
              : "Structure notes again"
            : "Structure & save notes"}
        </button>
        <p className="mt-2.5 text-center text-[11px] leading-relaxed text-[var(--live-faint)]">
          Turns the transcript{personalNotes.length > 0 ? " and your notes" : ""}{" "}
          into a saved outline with headings, key points and scriptures.
        </p>
      </section>
    </>
  );
}

/* Notes composer & editable block ----------------------------------------- */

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
      className="mt-3 flex items-end gap-2 rounded-[20px] bg-[var(--live-soft)] p-1.5 pl-4 ring-1 ring-transparent transition-shadow focus-within:ring-[var(--live-accent)]/60"
    >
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
        className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent py-2.5 text-[13.5px] leading-[1.5] text-[var(--live-ink)] outline-none placeholder:text-[var(--live-faint)]"
      />
      <button
        type="submit"
        disabled={!draft.trim()}
        aria-label="Add note"
        className="mb-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--live-accent)] text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] disabled:bg-[#232838] disabled:text-[var(--live-faint)]"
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
    <li className="group relative flex items-start gap-1 rounded-xl px-1.5 py-2 transition-colors focus-within:bg-[var(--live-soft)] sm:hover:bg-[var(--live-soft)]">
      <GripVertical
        aria-hidden="true"
        className="mt-[5px] size-3.5 shrink-0 text-[var(--live-faint)] opacity-45"
      />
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
          className="block w-full resize-none overflow-hidden bg-transparent text-[13.5px] leading-[1.65] text-[var(--live-ink)] outline-none"
        />
        <span className="mt-1 block text-[10px] tracking-[0.02em] text-[var(--live-faint)]">
          {note.time}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onDelete(note.id)}
        aria-label="Delete note"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-[var(--live-faint)] transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)] sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
      >
        <Trash2 className="size-3.5" />
      </button>
    </li>
  );
}

/* Structured outline ------------------------------------------------------ */

function OutlineDocument({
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
  const { stats } = structured;
  const statParts = [
    `${stats.sections} ${stats.sections === 1 ? "section" : "sections"}`,
    `${stats.points} ${stats.points === 1 ? "point" : "points"}`,
    `${stats.scriptures} ${stats.scriptures === 1 ? "scripture" : "scriptures"}`,
  ];
  if (stats.personalNotes > 0) {
    statParts.push(
      `${stats.personalNotes} ${stats.personalNotes === 1 ? "personal note" : "personal notes"}`,
    );
  }

  return (
    <>
      <h1 className="mt-4 text-[29px] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--live-ink)]">
        {structured.title}
      </h1>
      <p className="mt-2 text-[11.5px] text-[var(--live-faint)]">
        {statParts.join(" · ")}
      </p>

      {isStale ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[#141a36] p-3.5">
          <p className="text-[11.5px] leading-snug text-[#b9c6ff]">
            New lines or notes came in after this outline was saved.
          </p>
          <button
            type="button"
            onClick={onStructure}
            className="shrink-0 rounded-full bg-[var(--live-accent)] px-3.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
          >
            Update
          </button>
        </div>
      ) : null}

      {structured.bigIdea ? (
        <div className="mt-5 flex gap-3 rounded-2xl bg-[#141a36] p-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--live-accent)]/20 text-[var(--live-accent-light)]">
            <Lightbulb className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-[var(--live-accent-light)]">
              Big idea
            </p>
            <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#e4e9ff]">
              {structured.bigIdea}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-7">
        {structured.sections.map((section, index) => (
          <OutlineSection key={section.id} section={section} index={index} />
        ))}
      </div>

      <div className="mt-7 border-t border-white/[0.06] pt-5">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--live-accent)] text-[12px] font-bold text-white transition-colors hover:bg-[var(--live-accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live-accent-ring)]"
        >
          <Download className="size-4" />
          Download .md
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[10.5px] text-[var(--live-faint)]">
          <CheckCircle2 className="size-3.5 text-emerald-400/80" />
          Saved on this device · {structured.createdLabel}
        </p>
      </div>
    </>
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
      <div className="flex items-baseline gap-2.5">
        <span className="w-4 shrink-0 text-[10.5px] font-bold text-[var(--live-faint)]">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h2 className="text-[19px] font-bold leading-tight tracking-[-0.015em] text-[var(--live-ink)]">
          {section.heading}
        </h2>
      </div>

      {section.points.length > 0 ? (
        <ul className="mt-3 space-y-2.5 pl-[26px]">
          {section.points.map((point, pointIndex) => (
            <li
              key={pointIndex}
              className="relative text-[13.5px] leading-[1.65] text-[var(--live-muted)] before:absolute before:-left-3.5 before:top-[9px] before:size-1 before:rounded-full before:bg-[var(--live-accent-light)]"
            >
              {point}
            </li>
          ))}
        </ul>
      ) : null}

      {section.scriptures.length > 0 ? (
        <div className="mt-3.5 space-y-2.5 pl-[26px]">
          {section.scriptures.map((scripture, scriptureIndex) => (
            <blockquote
              key={`${scripture.reference}-${scriptureIndex}`}
              className="rounded-2xl bg-[var(--live-soft)] p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <BookOpen className="size-3.5 shrink-0 text-[var(--live-accent-light)]" />
                <span className="text-[11.5px] font-bold text-[var(--live-ink)]">
                  {scripture.reference}
                </span>
                {scripture.translation ? (
                  <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--live-subtle)]">
                    {scripture.translation}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-[13px] leading-[1.65] text-[var(--live-muted)]">
                {scripture.text}
              </p>
            </blockquote>
          ))}
        </div>
      ) : null}

      {section.personalNotes.length > 0 ? (
        <div className="mt-3.5 space-y-2.5 pl-[26px]">
          {section.personalNotes.map((note) => (
            <div
              key={note.id}
              className="rounded-2xl border-l-2 border-[var(--live-accent)] bg-[#10162a] px-4 py-3"
            >
              <p className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[var(--live-accent-light)]">
                <NotebookPen className="size-3" />
                From your notes
                <span className="font-medium normal-case tracking-normal text-[var(--live-faint)]">
                  · {note.time}
                </span>
              </p>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[var(--live-ink)]">
                {note.text}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
