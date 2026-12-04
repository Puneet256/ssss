import { FallingSnow, Bauble } from "../Doodles";


export default function TitleSlide() {
  return (
    <section className="relative flex h-full flex-col items-center justify-center px-8 text-center">
      <FallingSnow />

      <div className="relative z-10 flex flex-col items-center">
        <Bauble />

        <p className="mt-10 text-[0.65rem] uppercase tracking-[0.45em] text-brass">
          Welcome to the
        </p>

        <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,4.4rem)] leading-none text-cream">
          Slingshot Swing Secret Santa
        </h1>

        <p className="mt-7 text-[clamp(0.95rem,1.6vw,1.2rem)] text-cream/60">
          Three clues. One <span className="text-pom">Santa</span>.
        </p>
      </div>
    </section>
  );
}
