/**
 * The model. No React in here — just the show, the running order,
 * and the flat list of slides the deck walks through.
 */

export type Participant = {
  name: string;
  santa: string;
  /** Optional nickname. The reveal shows it beside the struck-out name. */
  nickname?: string;
  clues: [string, string, string];
};

export type EventInfo = {
  title: string;
  subtitle: string;
  date: string;
  venue: string;
  host: string;
  budget: string;
  tagline: string;
};

export type Show = {
  event: EventInfo;
  participants: Participant[];
};

export type QueueEntry = {
  participant: Participant;
  /** The person giving to `participant`. Their clues are what the room hears. */
  santa: Participant;
  round: number;
  previous: string[];
};

export type Slide =
  | { kind: "title" }
  | { kind: "intro"; entry: QueueEntry }
  | { kind: "clue"; entry: QueueEntry; clueIndex: number }
  | { kind: "reveal"; entry: QueueEntry }
  | { kind: "finale" };

/** Handle the round intro exposes so Enter can skip the spin. */
export type SnapRef = { current: (() => void) | null };

const ORDER_KEY = "ssss.order";
const INDEX_KEY = "ssss.index";
const SANTAS_KEY = "ssss.santas";

export function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * A shuffle with no fixed points, so nobody is their own Santa. Swapping a
 * fixed point forward can't create a new one because every name is unique.
 */
function derange(names: string[]): Record<string, string> {
  const santas = shuffle(names);

  for (let i = 0; i < names.length; i++) {
    if (santas[i] === names[i]) {
      const j = (i + 1) % names.length;
      [santas[i], santas[j]] = [santas[j], santas[i]];
    }
  }

  return Object.fromEntries(names.map((name, i) => [name, santas[i]]));
}

/** A saved draw is only reusable if it still covers tonight's names, once each. */
function isDraw(saved: unknown, names: string[]): saved is Record<string, string> {
  if (!saved || typeof saved !== "object") return false;

  const draw = saved as Record<string, string>;
  if (Object.keys(draw).length !== names.length) return false;
  if (!names.every((name) => name in draw)) return false;

  const picks = names.map((name) => draw[name]);
  if (!picks.every((pick) => names.includes(pick))) return false;
  if (new Set(picks).size !== names.length) return false;

  return names.every((name) => draw[name] !== name);
}

/**
 * Who gives to whom. Real assignments in data.json win. While they're blank we
 * draw a random one and remember it, so a refresh doesn't change the answer
 * halfway through the show.
 */
export function resolveSantas(
  participants: Participant[],
): Record<string, string> {
  const names = participants.map((p) => p.name);

  if (participants.length > 0 && participants.every((p) => p.santa.trim())) {
    return Object.fromEntries(participants.map((p) => [p.name, p.santa]));
  }

  try {
    const saved = JSON.parse(localStorage.getItem(SANTAS_KEY) ?? "null");
    if (isDraw(saved, names)) return saved;
  } catch {
    // stale cache — redraw
  }

  const draw = derange(names);
  localStorage.setItem(SANTAS_KEY, JSON.stringify(draw));
  return draw;
}

export async function loadShow(): Promise<Show> {
  const response = await fetch("/data.json", { cache: "no-store" });
  return response.json();
}

/** Last time's order, if it still fits tonight's names. Otherwise a fresh shuffle. */
export function readOrder(names: string[]): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(ORDER_KEY) ?? "null");
    if (
      Array.isArray(saved) &&
      saved.length === names.length &&
      saved.every((name) => names.includes(name))
    ) {
      return saved;
    }
  } catch {
    // stale cache — reshuffle
  }
  return shuffle(names);
}

export function readIndex(): number {
  const saved = Number(localStorage.getItem(INDEX_KEY));
  return Number.isFinite(saved) && saved > 0 ? saved : 0;
}

export function saveProgress(order: string[], index: number) {
  localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  localStorage.setItem(INDEX_KEY, String(index));
}

export function clearProgress() {
  localStorage.removeItem(ORDER_KEY);
  localStorage.removeItem(INDEX_KEY);
  localStorage.removeItem(SANTAS_KEY);
}

export function makeSlides(
  show: Show,
  order: string[],
  santas: Record<string, string>,
): Slide[] {
  const byName = new Map(show.participants.map((p) => [p.name, p]));
  const queue = order.map((name) => byName.get(name)!);

  const slides: Slide[] = [{ kind: "title" }];
  const previous: string[] = [];

  queue.forEach((participant, i) => {
    const entry = {
      participant,
      santa: byName.get(santas[participant.name])!,
      round: i + 1,
      previous: [...previous],
    };
    slides.push({ kind: "intro", entry });
    slides.push({ kind: "clue", entry, clueIndex: 0 });
    slides.push({ kind: "clue", entry, clueIndex: 1 });
    slides.push({ kind: "clue", entry, clueIndex: 2 });
    slides.push({ kind: "clue", entry, clueIndex: 3 });
    slides.push({ kind: "reveal", entry });
    previous.push(participant.name);
  });

  slides.push({ kind: "finale" });
  return slides;
}
