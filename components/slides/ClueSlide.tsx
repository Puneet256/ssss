import type { QueueEntry } from "@/lib/types";

const LABELS = ["The vague one", "Getting warmer", "The dead giveaway"];

export default function ClueSlide({
  entry,
  clueIndex,
}: {
  entry: QueueEntry;
  clueIndex: number;
}) {
  const clues = entry.participant.clues;

  return (
    <section className="mx-auto flex h-full w-full max-w-[min(92vw,60rem)] flex-col justify-center px-4">
      <div className="flex items-baseline justify-between border-b border-gold/20 pb-4">
        <span className="text-xs uppercase tracking-[0.3em] text-brass">
          Round {entry.round}
        </span>
        <span className="text-xs uppercase tracking-[0.3em] text-cream/50">
          For {entry.participant.name}
        </span>
      </div>

      {clueIndex > 0 && (
        <div className="mt-8 flex flex-col gap-4">
          {clues.slice(0, clueIndex).map((clue, i) => (
            <p key={i} className="text-[clamp(0.85rem,1.4vw,1.1rem)] text-cream/40">
              <span className="mr-3 text-brass">{i + 1}.</span>
              {clue}
            </p>
          ))}
        </div>
      )}

      <div className={clueIndex > 0 ? "mt-8" : "mt-12"}>
        <p className="text-xs uppercase tracking-[0.3em] text-brass">
          Clue {clueIndex + 1} of 3 · {LABELS[clueIndex]}
        </p>
        <p className="mt-4 font-display text-[clamp(1.5rem,3.2vw,2.7rem)] leading-snug text-cream">
          {clues[clueIndex]}
        </p>
      </div>
    </section>
  );
}
