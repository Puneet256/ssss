export default function DirtySanta({
  stage,
}: {
  stage: "invite" | "thanks";
}) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="text-[0.65rem] uppercase tracking-[0.45em] text-pom">
        Off the list
      </p>

      {stage === "invite" ? (
        <>
          <h1 className="mt-5 font-display text-[clamp(2rem,5.6vw,4.6rem)] leading-none text-gold">
            It&apos;s Dirty Santa time
          </h1>

          <p className="mt-8 max-w-[34rem] text-[clamp(0.95rem,1.6vw,1.2rem)] text-cream/60">
            No order. No names. Decide it in the room.
          </p>

          <p className="mt-10 text-[0.65rem] uppercase tracking-[0.3em] text-brass">
            Enter when the gift is handed over
          </p>
        </>
      ) : (
        <>
          <h1 className="mt-5 font-display text-[clamp(2rem,5.6vw,4.6rem)] leading-none text-gold">
            Thank you, Dirty Santa
          </h1>

          <p className="mt-12 text-[0.65rem] uppercase tracking-[0.3em] text-brass">
            Enter — back to the list
          </p>
        </>
      )}
    </section>
  );
}
