import type { EventInfo } from "@/lib/types";

export default function FinaleSlide({ event }: { event: EventInfo }) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-brass">
        That&apos;s a wrap
      </p>

      <h2 className="mt-6 font-display text-[clamp(2.2rem,6vw,4.4rem)] text-gold">
        Merry &amp; Mysterious
      </h2>

      <p className="mt-6 text-base italic text-cream/55">{event.tagline}</p>

      <p className="mt-12 text-xs uppercase tracking-[0.25em] text-cream/30">
        {event.host} · {event.venue} · {event.date}
      </p>
    </section>
  );
}
