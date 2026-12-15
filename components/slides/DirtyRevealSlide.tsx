import type { Entry } from "@/model";

/** The end of a dirty round: one of the fake names, not the real Santa. */
export default function DirtyRevealSlide({
  entry,
  name,
}: {
  entry: Entry;
  name: string;
}) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <span className="-rotate-2 border border-naughty/45 px-3 py-1 text-[0.55rem] uppercase tracking-[0.4em] text-naughty">
        Dirty Santa
      </span>

      <p className="mt-8 text-xs uppercase tracking-[0.3em] text-white">
        {entry.participant.name}&apos;s Dirty Santa is...
      </p>

      <h2 className="mt-5 font-display text-[clamp(2.8rem,10vw,7rem)] leading-none text-gold-bright">
        {name}
      </h2>

      <p className="mt-8 max-w-[34rem] text-[clamp(0.95rem,1.6vw,1.2rem)] text-cream/45">
        Some gifts are better left unopened.
      </p>
    </section>
  );
}
