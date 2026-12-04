import type { QueueEntry } from "@/model";

export default function GuessSlide({ entry }: { entry: QueueEntry }) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-brass">
        {entry.participant.name} | Time to guess
      </p>

      <h2 className="mt-6 font-display text-[clamp(1.9rem,5vw,3.8rem)] text-cream">
        Who is your <span className="text-pom">Santa</span>?
      </h2>

      <div className="mt-10 flex max-w-3xl flex-col gap-3 text-left">
        {entry.participant.clues.map((clue, i) => (
          <p key={i} className="text-[clamp(0.85rem,1.4vw,1.1rem)] text-cream/40">
            <span className="mr-3 text-brass">{i + 1}.</span>
            {clue}
          </p>

        ))}
      </div>

      <p className="mt-10 text-sm text-cream/35">
        Let them guess. Enter to reveal.
      </p>
    </section>
  );
}
