import type { QueueEntry } from "@/lib/types";

export default function RevealSlide({ entry }: { entry: QueueEntry }) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-brass">
        The Santa was
      </p>

      <h2 className="mt-5 font-display text-[clamp(2.8rem,10vw,7rem)] leading-none text-gold">
        {entry.participant.santa}
      </h2>

      <p className="mt-8 text-xs uppercase tracking-[0.25em] text-cream/45">
        A gift for {entry.participant.name}
      </p>
    </section>
  );
}
