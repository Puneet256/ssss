import type { QueueEntry } from "@/model";

export default function RevealSlide({ entry }: { entry: QueueEntry }) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-white">
        {entry.participant.name}&apos;s Santa is...
      </p>

      {entry.santa.nickname ? (
        <h2 className="mt-5 flex flex-wrap items-baseline justify-center gap-x-5 gap-y-2 leading-none">
          <span className="font-display text-[clamp(1.6rem,4.6vw,3.4rem)] text-cream/40 line-through decoration-pom/70">
            {entry.santa.name}
          </span>
          <span className="font-display text-[clamp(2.8rem,10vw,7rem)] text-gold">
            {entry.santa.nickname}
          </span>
        </h2>
      ) : (
        <h2 className="mt-5 font-display text-[clamp(2.8rem,10vw,7rem)] leading-none text-gold">
          {entry.santa.name}
        </h2>
      )}
    </section>
  );
}
