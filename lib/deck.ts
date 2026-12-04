import type { Participant, Slide, SSSSData, EventInfo } from "./types";

export function shuffle<T>(input: readonly T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Stable fingerprint of the roster, so a saved order is discarded if the data changes. */
export function signatureOf(data: SSSSData): string {
  return data.participants
    .map((p) => p.name)
    .slice()
    .sort()
    .join("|");
}

export function isPermutation(order: unknown, names: string[]): order is string[] {
  if (!Array.isArray(order) || order.length !== names.length) return false;
  const a = [...order].sort().join("|");
  const b = [...names].sort().join("|");
  return a === b;
}

export function buildSlides(data: SSSSData, queue: Participant[]): Slide[] {
  const slides: Slide[] = [{ kind: "title" }];
  const previous: string[] = [];

  queue.forEach((participant, i) => {
    const entry = { participant, round: i + 1, previous: [...previous] };
    slides.push({ kind: "intro", entry });
    slides.push({ kind: "clue", entry, clueIndex: 0 });
    slides.push({ kind: "clue", entry, clueIndex: 1 });
    slides.push({ kind: "clue", entry, clueIndex: 2 });
    slides.push({ kind: "guess", entry });
    slides.push({ kind: "reveal", entry });
    previous.push(participant.name);
  });

  slides.push({ kind: "finale" });
  return slides;
}

export type ValidationResult =
  | { ok: true; data: SSSSData }
  | { ok: false; error: string };

function text(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function validate(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "data.json is empty or is not valid JSON." };
  }

  const obj = raw as Record<string, unknown>;
  const eventRaw =
    obj.event && typeof obj.event === "object"
      ? (obj.event as Record<string, unknown>)
      : {};

  const event: EventInfo = {
    title: text(eventRaw.title, "SSSS Extravaganza"),
    subtitle: text(eventRaw.subtitle, "Three Clues. One Santa."),
    date: text(eventRaw.date, "23 December"),
    venue: text(eventRaw.venue, "Khar Social"),
    host: text(eventRaw.host, "Punelf"),
    budget: text(eventRaw.budget, "₹500–₹1,000"),
    tagline: text(
      eventRaw.tagline,
      "What Santa knows, Santa keeps secret.",
    ),
  };

  if (!Array.isArray(obj.participants) || obj.participants.length === 0) {
    return { ok: false, error: "data.json has no participants array." };
  }

  const participants: Participant[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < obj.participants.length; i++) {
    const rawP = obj.participants[i];
    const label = `Participant ${i + 1}`;

    if (!rawP || typeof rawP !== "object") {
      return { ok: false, error: `${label} is not an object.` };
    }

    const p = rawP as Record<string, unknown>;
    const name = text(p.name, "");
    if (!name) {
      return { ok: false, error: `${label} is missing a "name".` };
    }
    if (seen.has(name)) {
      return {
        ok: false,
        error: `Duplicate name "${name}". Every participant needs a unique name.`,
      };
    }
    seen.add(name);

    const santa = text(p.santa, "");
    if (!santa) {
      return { ok: false, error: `"${name}" is missing a "santa".` };
    }

    const clues = p.clues;
    if (
      !Array.isArray(clues) ||
      clues.length !== 3 ||
      clues.some((c) => typeof c !== "string" || !c.trim())
    ) {
      return {
        ok: false,
        error: `"${name}" needs exactly three non-empty clues.`,
      };
    }

    participants.push({
      name,
      santa,
      clues: [clues[0], clues[1], clues[2]] as [string, string, string],
    });
  }

  for (const p of participants) {
    if (p.santa === p.name) {
      return {
        ok: false,
        error: `"${p.name}" has been assigned to themselves. Fix the draw.`,
      };
    }
    if (!seen.has(p.santa)) {
      return {
        ok: false,
        error: `"${p.name}" has an unknown santa "${p.santa}".`,
      };
    }
  }

  return { ok: true, data: { event, participants } };
}
