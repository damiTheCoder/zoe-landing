export type TranscriptLine = { id: number; time: string; text: string };

export type VerseItem = {
  id: number;
  reference: string;
  text: string;
  translation?: string;
  time: string;
};

export type PersonalNote = { id: number; time: string; text: string };

export type StructuredScripture = {
  reference: string;
  text: string;
  translation?: string;
};

export type StructuredSection = {
  id: number;
  heading: string;
  points: string[];
  scriptures: StructuredScripture[];
  personalNotes: { id: number; text: string; time: string }[];
};

export type StructuredNotes = {
  id: number;
  roomCode: string;
  title: string;
  serviceDate: string;
  createdAt: string;
  createdLabel: string;
  bigIdea: string;
  stats: {
    sections: number;
    points: number;
    scriptures: number;
    personalNotes: number;
    transcriptLines: number;
  };
  sections: StructuredSection[];
  sourceSignature: string;
};

export type StructureInput = {
  roomCode: string;
  title: string;
  serviceDate: string;
  transcript: TranscriptLine[];
  personalNotes: PersonalNote[];
  verses: VerseItem[];
};

export function contentSignature(
  transcript: TranscriptLine[],
  personalNotes: PersonalNote[],
  verses: VerseItem[] = [],
) {
  const lastLine = transcript[transcript.length - 1];
  const lastPersonal = personalNotes[personalNotes.length - 1];
  const lastVerse = verses[verses.length - 1];
  const transcriptChars = transcript.reduce(
    (total, line) => total + line.text.length,
    0,
  );
  const personalChars = personalNotes.reduce(
    (total, note) => total + note.text.length,
    0,
  );
  return [
    transcript.length,
    lastLine?.id ?? 0,
    transcriptChars,
    personalNotes.length,
    lastPersonal?.id ?? 0,
    personalChars,
    verses.length,
    lastVerse?.id ?? 0,
  ].join(":");
}

const STOPWORDS = new Set(
  `a about above after again against all am an and any are aren't as at be because been before being below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't it it's its itself let's me more most mustn't my myself no nor not of off on once only or other ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's these they they'd they'll they're they've this those through to too under until up very was wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while who who's whom why why's with won't would wouldn't you you'd you'll you're you've your yours yourself yourselves`
    .split(/\s+/)
    .filter(Boolean),
);

// Spoken filler that makes a poor headline or key term.
const FILLER = new Set(
  `actually also always amen another anybody anyone anything around back because before being believe better brothers came cause certainly church come comes coming could day days dear did does doing done down during each early either else enough even evening ever every everybody everyone everything exactly father feel feeling felt first firstly from getting give given goes going gonna good got great had has have having hear heard hello here hey him his how however huh huh just know last later least less let lets life like little look looked looking lord lot made make makes making many may maybe mean means might minute minutes morning much must myself need needed needs never next nice night nobody none nothing notice now okay once one only onto other others ought our ours ourselves outside over part people perhaps person please pretty probably put quite rather really remember right said same saw say saying says second secondly see seem seems seen shall she should since so some somebody someone something sometimes soon still such sure take taken tell telling than thank thanks that thats the their them then there therefore these they thing things think thinking this those though thought through thus time times today told took toward under until upon very want wanted wants was way ways well went were what whatever when where whether which while who whoever whole whom why will with without won't would yeah year years yes yesterday yet you young your yours yourself`
    .split(/\s+/)
    .filter(Boolean),
);

const TRANSITION =
  /^(first(ly)?|second(ly)?|third(ly)?|fourth(ly)?|finally|lastly|next|so|therefore|thus|and so|in conclusion|to conclude|let us|let's|today|this morning|this evening|notice|remember|consider|think about|look at|another thing|here is|the bible says|scripture says|now)\b/i;

const GREETING =
  /^(good (morning|afternoon|evening)|hello|hi|welcome|amen|thank|praise)\b/i;

// Words too generic to make a useful section heading when a more specific
// key term is available.
const HEADING_AVOID = new Set([
  "god",
  "lord",
  "jesus",
  "christ",
  "church",
  "spirit",
  "man",
  "men",
  "people",
  "person",
  "life",
  "today",
  "day",
  "days",
  "time",
  "times",
  "thing",
  "things",
  "way",
  "ways",
  "word",
  "words",
]);

function parseMinutes(time: string): number | null {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

function cleanText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function splitSentences(text: string): string[] {
  const clean = cleanText(text);
  if (!clean) return [];
  // Protect a few common abbreviations before splitting on sentence ends.
  const safe = clean
    .replace(/\b(Mr|Mrs|Ms|Dr|St|Jr|Sr|vs|etc)\./gi, "$1<dot>")
    .replace(/\b(e\.g|i\.e)\./gi, (match) => match.replace(/\./g, "<dot>"));
  return safe
    .split(/(?<=[.!?…])\s+(?=[A-Z0-9"'“])/)
    .map((sentence) => sentence.replace(/<dot>/g, ".").trim())
    .filter((sentence) => sentence.replace(/[^A-Za-z0-9]/g, "").length > 0);
}

function words(text: string) {
  return text.toLowerCase().match(/[a-z][a-z']+/g) ?? [];
}

function stem(word: string) {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 4 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 3 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 4 && word.endsWith("es")) return word.slice(0, -2);
  if (word.length > 4 && word.endsWith("s") && !word.endsWith("ss")) {
    return word.slice(0, -1);
  }
  return word;
}

function keyTerms(text: string) {
  return words(text)
    .map(stem)
    .filter((word) => word.length >= 3)
    .filter((word) => !STOPWORDS.has(word) && !FILLER.has(word));
}

function titleCase(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function truncate(text: string, max = 220) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : max).trim()}…`;
}

function sentenceScore(sentence: string, sectionTerms: Set<string>) {
  const sentenceWords = words(sentence);
  const count = sentenceWords.length;
  let score = 0;
  if (count >= 7 && count <= 26) score += 3;
  else if (count >= 4 && count <= 34) score += 1;
  else score -= 2;
  const terms = keyTerms(sentence);
  for (const term of terms) {
    if (sectionTerms.has(term)) score += 2;
  }
  if (/^(and|but|so|because|which|that|then|or)\b/i.test(sentence)) score -= 1;
  if (/[?!]$/.test(sentence)) score += 0.5;
  return score;
}

function selectPoints(
  sentences: string[],
  sectionTerms: Set<string>,
  max = 4,
): string[] {
  if (sentences.length <= max) return sentences.map((s) => truncate(s));
  const ranked = sentences
    .map((text, index) => ({
      text,
      index,
      score: sentenceScore(text, sectionTerms) + (index === 0 ? 0.5 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, max)
    .sort((a, b) => a.index - b.index);
  return ranked.map((item) => truncate(item.text));
}

function sectionTerms(sentences: string[]) {
  const counts = new Map<string, number>();
  sentences.forEach((sentence, index) => {
    const weight = index === 0 ? 1.35 : 1;
    for (const term of keyTerms(sentence)) {
      counts.set(term, (counts.get(term) ?? 0) + weight);
    }
  });
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return { sorted, set: new Set(sorted.map(([term]) => term)) };
}

type SectionDraft = {
  sentences: string[];
  minutes: number[];
  text: string;
};

function buildSectionDrafts(transcript: TranscriptLine[]): SectionDraft[] {
  type Unit = { text: string; minute: number | null };
  const units: Unit[] = [];
  for (const line of transcript) {
    const minute = parseMinutes(line.time);
    for (const sentence of splitSentences(line.text)) {
      units.push({ text: sentence, minute });
    }
  }
  if (units.length === 0) return [];

  const drafts: SectionDraft[] = [];
  let current: Unit[] = [];

  const flush = () => {
    if (current.length === 0) return;
    drafts.push({
      sentences: current.map((unit) => unit.text),
      minutes: current
        .map((unit) => unit.minute)
        .filter((minute): minute is number => minute !== null),
      text: current.map((unit) => unit.text).join(" "),
    });
    current = [];
  };

  for (const unit of units) {
    const currentWords = current.reduce(
      (total, item) => total + words(item.text).length,
      0,
    );
    const previousMinute = current[current.length - 1]?.minute ?? null;
    const gap =
      unit.minute !== null && previousMinute !== null
        ? unit.minute - previousMinute
        : 0;

    const shouldBreak =
      current.length > 0 &&
      ((current.length >= 3 && TRANSITION.test(unit.text)) ||
        currentWords + words(unit.text).length > 95 ||
        current.length >= 6 ||
        (gap >= 3 && current.length >= 3));

    if (shouldBreak) flush();
    current.push(unit);
  }
  flush();

  // Fold a lonely closing sentence into the previous section.
  if (drafts.length > 1) {
    const last = drafts[drafts.length - 1];
    const previous = drafts[drafts.length - 2];
    if (last.sentences.length === 1 && previous.sentences.length < 6) {
      previous.sentences.push(...last.sentences);
      previous.minutes.push(...last.minutes);
      previous.text = `${previous.text} ${last.text}`;
      drafts.pop();
    }
  }
  return drafts;
}

function makeHeading(
  sentences: string[],
  index: number,
  used: Set<string>,
): string {
  const { sorted } = sectionTerms(sentences);
  if (sorted.length === 0) return `Main point ${index + 1}`;
  // Prefer the strongest specific key term that has not already named a
  // section, so every heading stays distinct and meaningful.
  for (const [term] of sorted) {
    if (HEADING_AVOID.has(term)) continue;
    const candidate = titleCase(term);
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  for (const [term] of sorted) {
    const candidate = titleCase(term);
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  const base = titleCase(sorted[0][0]);
  let n = index + 1;
  let heading = `${base} ${n}`;
  while (used.has(heading)) {
    n += 1;
    heading = `${base} ${n}`;
  }
  used.add(heading);
  return heading;
}

function verseBook(reference: string) {
  const match = reference.trim().match(/^((?:\d\s+)?[A-Za-z][A-Za-z\s]+?)\s+\d/);
  return match ? match[1].trim().toLowerCase() : reference.trim().toLowerCase();
}

function pickBigIdea(sentences: string[], terms: Set<string>) {
  const candidates = sentences.filter(
    (sentence) => !GREETING.test(sentence) && words(sentence).length >= 5,
  );
  const pool = (candidates.length > 0 ? candidates : sentences).slice(0, 12);
  if (pool.length === 0) return "";
  const ranked = pool
    .map((sentence, index) => {
      const count = words(sentence).length;
      let score = sentenceScore(sentence, terms);
      if (count >= 9 && count <= 24) score += 2;
      if (index === 0) score += 0.5;
      return { sentence, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index);
  return truncate(ranked[0].sentence, 500);
}

function formatCreatedLabel(date: Date) {
  const day = date.getDate();
  const month = date.toLocaleDateString("en-GB", { month: "long" });
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

export function structureNotes(input: StructureInput): StructuredNotes {
  const now = new Date();
  const title = input.title.trim() || "Live service";
  const drafts = buildSectionDrafts(input.transcript);
  const allSentences = drafts.flatMap((draft) => draft.sentences);
  const globalTerms = sectionTerms(allSentences);
  const usedHeadings = new Set<string>();

  const sections: StructuredSection[] = drafts.map((draft, index) => {
    const body =
      draft.sentences.length > 1
        ? draft.sentences.filter((sentence) => !GREETING.test(sentence))
        : draft.sentences;
    const content = body.length > 0 ? body : draft.sentences;
    const { set } = sectionTerms(content);
    return {
      id: index + 1,
      heading: makeHeading(content, index, usedHeadings),
      points: selectPoints(content, set),
      scriptures: [],
      personalNotes: [],
    };
  });

  // A service with only personal notes or verses still produces a page.
  if (sections.length === 0) {
    const notesText = input.personalNotes.map((note) => note.text).join(" ");
    const { sorted } = sectionTerms(splitSentences(notesText));
    const heading = sorted[0]
      ? titleCase(sorted[0][0])
      : input.verses.length > 0
        ? "Scripture & reflection"
        : "My notes";
    sections.push({
      id: 1,
      heading,
      points: [],
      scriptures: [],
      personalNotes: [],
    });
  }

  const sectionRanges = drafts.map((draft) => {
    const sorted = [...draft.minutes].sort((a, b) => a - b);
    return {
      start: sorted[0] ?? null,
      end: sorted[sorted.length - 1] ?? null,
    };
  });

  const sectionForTime = (time: string, preferredBook?: string) => {
    if (preferredBook) {
      const matchIndex = sections.findIndex((section, index) => {
        const source = drafts[index]?.text ?? "";
        return source.toLowerCase().includes(preferredBook);
      });
      if (matchIndex >= 0) return matchIndex;
    }
    if (sectionRanges.length === 0) return 0;
    const minute = parseMinutes(time);
    if (minute === null) return sections.length - 1;
    for (let index = 0; index < sectionRanges.length; index += 1) {
      const range = sectionRanges[index];
      if (
        range.start !== null &&
        range.end !== null &&
        minute >= range.start &&
        minute <= range.end
      ) {
        return index;
      }
    }
    // Nearest section by start time.
    let bestIndex = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    sectionRanges.forEach((range, index) => {
      const anchor = range.start ?? range.end;
      if (anchor === null) return;
      const distance = Math.abs(anchor - minute);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });
    return bestIndex;
  };

  const seenVerses = new Set<string>();
  for (const verse of input.verses) {
    const key = `${verse.reference}|${verse.text}`;
    if (seenVerses.has(key)) continue;
    seenVerses.add(key);
    const targetIndex = sectionForTime(verse.time, verseBook(verse.reference));
    sections[targetIndex].scriptures.push({
      reference: verse.reference,
      text: verse.text,
      ...(verse.translation ? { translation: verse.translation } : {}),
    });
  }

  for (const note of input.personalNotes) {
    const text = cleanText(note.text);
    if (!text) continue;
    const targetIndex = sectionForTime(note.time);
    sections[targetIndex].personalNotes.push({
      id: note.id,
      text,
      time: note.time,
    });
  }

  // Pick the big idea first, then avoid repeating that exact sentence as a
  // bullet in its section.
  const bigIdeaSentence = pickBigIdea(allSentences, globalTerms.set);
  if (bigIdeaSentence) {
    const pointText = truncate(bigIdeaSentence);
    for (const section of sections) {
      if (section.points.length <= 1) continue;
      const match = section.points.indexOf(pointText);
      if (match >= 0) {
        section.points.splice(match, 1);
        break;
      }
    }
  }

  // If a section gained notes/verses but no transcript, keep its heading.
  const pointCount = sections.reduce(
    (total, section) => total + section.points.length,
    0,
  );
  const scriptureCount = sections.reduce(
    (total, section) => total + section.scriptures.length,
    0,
  );
  const personalCount = sections.reduce(
    (total, section) => total + section.personalNotes.length,
    0,
  );
  const bigIdea =
    truncate(bigIdeaSentence, 240) ||
    (input.personalNotes[0] ? truncate(cleanText(input.personalNotes[0].text), 240) : "") ||
    (input.verses[input.verses.length - 1]?.text ?? "");

  return {
    id: now.getTime(),
    roomCode: input.roomCode,
    title,
    serviceDate: input.serviceDate,
    createdAt: now.toISOString(),
    createdLabel: formatCreatedLabel(now),
    bigIdea,
    stats: {
      sections: sections.length,
      points: pointCount,
      scriptures: scriptureCount,
      personalNotes: personalCount,
      transcriptLines: input.transcript.length,
    },
    sections,
    sourceSignature: contentSignature(
      input.transcript,
      input.personalNotes,
      input.verses,
    ),
  };
}

export function structuredToMarkdown(doc: StructuredNotes, roomCode?: string) {
  const lines: string[] = [];
  lines.push(`# ${doc.title}`);
  lines.push(
    `${doc.serviceDate} · Room ${roomCode ?? doc.roomCode} · Structured ${doc.createdLabel}`,
  );
  lines.push("");
  if (doc.bigIdea) {
    lines.push(`> **Big idea:** ${doc.bigIdea}`);
    lines.push("");
  }
  doc.sections.forEach((section, index) => {
    lines.push(`## ${index + 1}. ${section.heading}`);
    if (section.points.length > 0) {
      lines.push("");
      for (const point of section.points) lines.push(`- ${point}`);
    }
    for (const scripture of section.scriptures) {
      lines.push("");
      lines.push(
        `> **${scripture.reference}${scripture.translation ? ` (${scripture.translation})` : ""}**`,
      );
      lines.push(`> ${scripture.text}`);
    }
    if (section.personalNotes.length > 0) {
      lines.push("");
      lines.push("**From my notes**");
      for (const note of section.personalNotes) {
        lines.push(`- ${note.text} _(${note.time})_`);
      }
    }
    lines.push("");
  });
  return `${lines.join("\n").trim()}\n`;
}

export function plainNotesExport(input: {
  roomCode: string | null;
  title?: string;
  transcript: TranscriptLine[];
  personalNotes: PersonalNote[];
}) {
  const header = [
    `Lite Room — ${input.title?.trim() || "Live Service Notes"}`,
    `Room ${input.roomCode ?? "—"}`,
    new Date().toLocaleString("en-NG"),
    "",
  ];
  const body: string[] = [];
  if (input.transcript.length > 0) {
    body.push("LIVE TRANSCRIPT");
    for (const line of input.transcript) body.push(`${line.time}  ${line.text}`);
    body.push("");
  }
  if (input.personalNotes.length > 0) {
    body.push("MY NOTES");
    for (const note of input.personalNotes) body.push(`${note.time}  ${note.text}`);
    body.push("");
  }
  if (body.length === 0) body.push("No notes were captured.");
  return `${header.join("\n")}\n${body.join("\n")}`.trimEnd() + "\n";
}
