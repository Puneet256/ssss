import type { Entry } from "@/model";
import ClueSlide from "./slides/ClueSlide";
import RevealSlide from "./slides/RevealSlide";

type Props = {
  entry: Entry;
  dirty: boolean;
  dirtyClues: readonly string[];
  dirtySanta: string | null;
  stage: number;
};

/**
 * One person's round. A dirty round is three clues and then a fake Santa
 * reveal in the exact same layout as the real one; a real round is three
 * clues, the guess prompt, and the reveal.
 */
export default function PersonRound({
  entry,
  dirty,
  dirtyClues,
  dirtySanta,
  stage,
}: Props) {
  if (dirty) {
    if (stage <= 2) {
      return <ClueSlide entry={entry} clues={dirtyClues} stage={stage} />;
    }

    if (!dirtySanta) return null;

    return (
      <RevealSlide
        entry={{
          ...entry,
          santa: { ...entry.santa, name: dirtySanta, nickname: undefined },
        }}
      />
    );
  }

  if (stage <= 3) {
    return <ClueSlide entry={entry} clues={entry.santa.clues} stage={stage} />;
  }

  return <RevealSlide entry={entry} />;
}

/** The last stage of a run. Pressing next from here returns to the list. */
export function lastStage(dirty: boolean) {
  return dirty ? 3 : 4;
}
