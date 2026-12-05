import type { QueueEntry } from "@/model";

export default function RevealSlide({ entry }: { entry: QueueEntry }) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-white">
        {entry.participant.name}&apos;s Santa was...
      </p>

      <h2 className="mt-5 font-display text-[clamp(2.8rem,10vw,7rem)] leading-none text-gold">
        {entry.participant.santa}
      </h2>
    </section>
  );
}
