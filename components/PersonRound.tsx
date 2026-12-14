import type { Entry } from "@/model";
import ClueSlide from "./slides/ClueSlide";
import NeverMindSlide from "./slides/NeverMindSlide";
import RevealSlide from "./slides/RevealSlide";

type Props = {
  entry: Entry;
  dirty: boolean;
  dirtyClues: readonly string[];
  stage: number;
};

/**
 * One person's round. A dirty round is three clues and then "never mind"; a
 * real round is three clues, the guess prompt, and the reveal.
 */
export default function PersonRound({
  entry,
  dirty,
  dirtyClues,
  stage,
}: Props) {
  if (dirty) {
    return stage <= 2 ? (
      <ClueSlide entry={entry} clues={dirtyClues} stage={stage} />
    ) : (
      <NeverMindSlide />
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
