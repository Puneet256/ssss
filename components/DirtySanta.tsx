export default function DirtySanta({
  stage,
}: {
  stage: "invite" | "thanks";
}) {
  return (
    <section className="flex h-full flex-col items-center justify-center px-8 text-center">
      <span className="-rotate-2 border border-naughty/45 px-3 py-1 text-[0.55rem] uppercase tracking-[0.4em] text-naughty">
        {stage === "invite" ? "Well, well, well... Someone's been naughty." : "Another Christmas Miracle!" }
      </span>

      {stage === "invite" ? (
        <>
          <h1 className="mt-6 font-display text-[clamp(2rem,5.6vw,4.6rem)] leading-none text-gold-bright">
            Uh oh! It&apos;s Dirty Santa time!
          </h1>

          <p className="mt-8 max-w-[34rem] text-[clamp(0.95rem,1.6vw,1.2rem)] text-cream/70">
            &apos;Tis the season to be questionable.
          </p>

          <p className="mt-10 text-[0.65rem] uppercase tracking-[0.3em] text-cream/45">
            Some gifts are better left unopened.
          </p>
        </>
      ) : (
        <>
           <h1 className="mt-6 font-display text-[clamp(2rem,5.6vw,4.6rem)] leading-none text-gold-bright">
            Thank you Dirty Santa!
          </h1>

          <p className="mt-8 max-w-[34rem] text-[clamp(0.95rem,1.6vw,1.2rem)] text-cream/70">
            NO REFUNDS. NO REGRETS.
          </p>

        </>
      )}
    </section>
  );
}
