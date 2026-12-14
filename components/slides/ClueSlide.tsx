import type { Entry } from "@/model";

/**
 * The three clues and the "time to guess" prompt. The same component plays the
 * dirty clues, so the room can't tell a dirty round from a real one.
 */
export default function ClueSlide({
  entry,
  clues,
  stage,
}: {
  entry: Entry;
  clues: readonly string[];
  stage: number;
}) {
  const isPrompt = stage >= clues.length;
  const shown = isPrompt ? clues : clues.slice(0, stage);

  return (
    <section
      className={
        "mx-auto flex h-full w-full max-w-[min(92vw,60rem)] flex-col justify-center px-4 " +
        (isPrompt ? "-translate-y-6" : "")
      }
    >
      <div className="flex items-baseline justify-between border-b border-gold/20 pb-4">
        <span className="text-xs uppercase tracking-[0.3em] text-cream/50">
          Santee - {entry.participant.name}
        </span>

        <h4 className="mt-6 font-display text-[clamp(0.9rem,2vw,3.8rem)] text-cream">
          Who is your <span className="text-pom">Santa</span>?
        </h4>
      </div>

      {shown.length > 0 && (
        <div className="mt-8 flex flex-col gap-4">
          {shown.map((clue, i) => (
            <p
              key={i}
              className="text-[clamp(0.85rem,1.4vw,1.1rem)] text-white/60"
            >
              <span className="mr-3 text-brass">{i + 1}.</span>
              {clue}
            </p>
          ))}
        </div>
      )}

      {isPrompt ? (
        <p className="mt-12 text-center font-display text-[clamp(1.5rem,3.2vw,2.7rem)] leading-snug text-gold">
          Time to guess
        </p>
      ) : (
        <div className={stage > 0 ? "mt-8" : "mt-12"}>
          <p className="text-xs uppercase tracking-[0.3em] text-brass">
            Clue #{stage + 1}
          </p>
          <p className="mt-4 font-display text-[clamp(1.5rem,3.2vw,2.7rem)] leading-snug text-cream">
            {clues[stage]}
          </p>
        </div>
      )}
    </section>
  );
}
