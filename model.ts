/**
 * The model. No React in here — just the show, who gives to whom, and the
 * small bits of state we keep in localStorage.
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

/** One person's round: the Santee and the Santa giving to them. */
export type Entry = {
  participant: Participant;
  santa: Participant;
};

export type DirtyEntry = {
  marked: boolean;
  /** The name shown at the end of the dirty round, typed in the admin. */
  santa: string;
  clues: [string, string, string];
};

export type DirtyConfig = Record<string, DirtyEntry>;

export type PersonProgress = {
  /** The dirty clue round and its fake reveal have been played. */
  dirtyShown: boolean;
  /** The real clues and the reveal have been played. */
  done: boolean;
};

export type Progress = Record<string, PersonProgress>;

export const SANTAS_KEY = "ssss.santas";
export const DIRTY_KEY = "ssss.dirty";
export const PROGRESS_KEY = "ssss.progress";
const LEGACY_KEYS = [
  "ssss.order",
  "ssss.index",
  "ssss.deck.v1",
  "ssss.dirty-picks",
];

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

/** A–Z, case-insensitive. */
export function alphabetical(participants: readonly Participant[]): Participant[] {
  return [...participants].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
  );
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function emptyDirtyEntry(): DirtyEntry {
  return { marked: false, santa: "", clues: ["", "", ""] };
}

export function readDirty(): DirtyConfig {
  try {
    const raw = asRecord(JSON.parse(localStorage.getItem(DIRTY_KEY) ?? "null"));
    if (!raw) return {};

    const config: DirtyConfig = {};
    for (const [name, value] of Object.entries(raw)) {
      const entry = asRecord(value);
      if (!entry) continue;

      const clues = Array.isArray(entry.clues) ? entry.clues : [];
      config[name] = {
        marked: entry.marked === true,
        santa: typeof entry.santa === "string" ? entry.santa : "",
        clues: [
          typeof clues[0] === "string" ? clues[0] : "",
          typeof clues[1] === "string" ? clues[1] : "",
          typeof clues[2] === "string" ? clues[2] : "",
        ],
      };
    }
    return config;
  } catch {
    return {};
  }
}

export function saveDirty(config: DirtyConfig) {
  localStorage.setItem(DIRTY_KEY, JSON.stringify(config));
}

export function readProgress(): Progress {
  try {
    const raw = asRecord(JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "null"));
    if (!raw) return {};

    const progress: Progress = {};
    for (const [name, value] of Object.entries(raw)) {
      const entry = asRecord(value);
      if (!entry) continue;
      progress[name] = {
        dirtyShown: entry.dirtyShown === true,
        done: entry.done === true,
      };
    }
    return progress;
  } catch {
    return {};
  }
}

export function saveProgress(progress: Progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

/** Clear who has been shown. The dirty clues and names stay. */
export function clearProgress() {
  localStorage.removeItem(PROGRESS_KEY);
  for (const key of LEGACY_KEYS) localStorage.removeItem(key);
}
