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

export type SSSSData = {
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

/** Imperative handle the round intro exposes so Enter can skip the spin. */
export type SnapRef = { current: (() => void) | null };
