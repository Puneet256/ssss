import FallingSnow from "../FallingSnow";

function Bauble() {
  const size = "clamp(8.5rem,17vw,11.5rem)";

  return (
    <div className="flex flex-col items-center">
      {/* hanging ring */}
      <svg
        width="18"
        height="14"
        viewBox="0 0 18 14"
        className="text-gold/70"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        aria-hidden="true"
      >
        <circle cx="9" cy="7" r="5.5" />
      </svg>

      {/* cap */}
      <svg
        width="46"
        height="16"
        viewBox="0 0 46 16"
        className="text-gold/70"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 0 H39 L35 13 H11 Z" />
        <line x1="11.5" y1="6" x2="34.5" y2="6" strokeWidth="0.8" />
      </svg>

      {/* body */}
      <div
        className="relative -mt-1 grid place-items-center rounded-full border border-gold/60 bg-ink"
        style={{ width: size, height: size }}
      >
        <span className="font-display text-[clamp(1.5rem,3.2vw,2.4rem)] tracking-[0.12em] text-gold">
          SSSS
        </span>

        {/* highlight + a marquee band */}
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full text-gold/25"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M22 34a40 40 0 0 1 15-16"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M20 62a38 38 0 0 0 8 16"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.6"
          />
          <line x1="16" y1="26" x2="84" y2="26" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
          <line x1="12" y1="30" x2="88" y2="30" stroke="currentColor" strokeWidth="0.6" opacity="0.35" />
        </svg>

        {/* little glint */}
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full text-gold/60"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M64 66l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

export default function TitleSlide() {
  return (
    <section className="relative flex h-full flex-col items-center justify-center px-8 text-center">
      <FallingSnow />

      <div className="relative z-10 flex flex-col items-center">
        <Bauble />

        <p className="mt-10 text-[0.65rem] uppercase tracking-[0.45em] text-brass">
          Slingshot Swing
        </p>

        <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,4.4rem)] leading-none text-cream">
          Secret Santa
        </h1>

        <p className="mt-7 text-[clamp(0.95rem,1.6vw,1.2rem)] text-cream/60">
          Three clues. One <span className="text-pom">Santa</span>.
        </p>
      </div>
    </section>
  );
}
