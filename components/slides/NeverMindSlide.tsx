/**
 * The end of a dirty round. Nothing was guessed, nothing was revealed — the
 * list comes back and the real round can be played later.
 */
export default function NeverMindSlide() {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-brass">
        On second thought...
      </p>

      <h2 className="mt-6 font-display text-[clamp(2rem,6vw,4.4rem)] leading-tight text-cream">
        Never mind, never mind.
      </h2>

      <p className="mt-8 max-w-[34rem] text-[clamp(0.95rem,1.6vw,1.2rem)] text-cream/55">
        Wrong envelope. Back to the list.
      </p>
    </section>
  );
}
