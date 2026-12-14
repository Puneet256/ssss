import type { Entry } from "@/model";

export default function RevealSlide({ entry }: { entry: Entry }) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-white">
        {entry.participant.name}&apos;s Santa is...
      </p>

      <h2 className="mt-5 flex flex-col items-center justify-center gap-y-2 font-display text-[clamp(2.8rem,10vw,7rem)] leading-none">
        <span
          className={
            entry.santa.nickname
              ? "text-gold/50 line-through decoration-pom/70"
              : "text-gold"
          }
        >
          {entry.santa.name}
        </span>
        {entry.santa.nickname && (
          <span className="text-gold"> {entry.santa.nickname}! </span>
        )}
      </h2>
    </section>
  );
}
