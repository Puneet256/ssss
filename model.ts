/**
 * The model. No React in here — just the show, the running order,
 * and the flat list of slides the deck walks through.
 */

export type Participant = {
  name: string;
  santa: string;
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
  round: number;
  previous: string[];
};

export type Slide =
  | { kind: "title" }
  | { kind: "intro"; entry: QueueEntry }
  | { kind: "clue"; entry: QueueEntry; clueIndex: number }
  | { kind: "guess"; entry: QueueEntry }
  | { kind: "reveal"; entry: QueueEntry }
  | { kind: "finale" };

/** Handle the round intro exposes so Enter can skip the spin. */
export type SnapRef = { current: (() => void) | null };

const ORDER_KEY = "ssss.order";
const INDEX_KEY = "ssss.index";

export function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
}

export function makeSlides(show: Show, order: string[]): Slide[] {
  const byName = new Map(show.participants.map((p) => [p.name, p]));
  const queue = order.map((name) => byName.get(name)!);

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
