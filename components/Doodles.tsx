"use client";

import { useMemo } from "react";

/* ---------- static line art ---------- */

function PineSprig({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 160"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M50 152 C 48 112, 53 62, 50 16" />
      {Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        const y = 26 + t * 108;
        const spread = 30 * (1 - t * 0.62);
        const cx = 50 + Math.sin(t * 2.6) * 2;
        return (
          <g key={i}>
            <line x1={cx} y1={y} x2={cx - spread} y2={y + 9} />
            <line x1={cx} y1={y} x2={cx + spread} y2={y + 9} />
          </g>
        );
      })}
      <circle cx="50" cy="12" r="2.4" />
    </svg>
  );
}

function Holly({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 90"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M50 52 C 36 32, 20 22, 8 26 C 18 42, 34 54, 50 52 Z" />
      <path d="M50 52 C 64 32, 80 22, 92 26 C 82 42, 66 54, 50 52 Z" />
      <path d="M50 52 C 38 40, 24 30, 8 26" strokeWidth="0.8" />
      <path d="M50 52 C 62 40, 76 30, 92 26" strokeWidth="0.8" />
      <circle cx="44" cy="62" r="4" />
      <circle cx="56" cy="64" r="4" />
      <circle cx="50" cy="73" r="4" />
    </svg>
  );
}

function Tree({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 124"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M50 0 L53 5 L60 8 L53 11 L50 16 L47 11 L40 8 L47 5 Z" />
      <path d="M50 22 L62 46 L38 46 Z" />
      <path d="M50 42 L72 74 L28 74 Z" />
      <path d="M50 68 L82 104 L18 104 Z" />
      <path d="M44 104 L56 104 L56 118 L44 118 Z" />
    </svg>
  );
}

function Star({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M50 0 L57 43 L100 50 L57 57 L50 100 L43 57 L0 50 L43 43 Z" />
    </svg>
  );
}

function Snowflake({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 50 50)`}>
          <line x1="50" y1="50" x2="50" y2="8" />
          <line x1="50" y1="22" x2="42.5" y2="14.5" />
          <line x1="50" y1="22" x2="57.5" y2="14.5" />
          <line x1="50" y1="36" x2="43.5" y2="29.5" />
          <line x1="50" y1="36" x2="56.5" y2="29.5" />
        </g>
      ))}
      <circle cx="50" cy="50" r="3" />
    </svg>
  );
}

export function Ornaments() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <PineSprig className="absolute left-4 top-4 h-44 w-24 text-gold/25" />
      <Holly className="absolute right-8 top-8 h-20 w-20 text-gold/30" />

      <Tree className="absolute bottom-14 left-5 h-28 w-20 text-gold/20" />
      <Star className="absolute left-16 bottom-48 h-4 w-4 text-gold/30" />

      <Snowflake className="absolute right-14 bottom-24 h-11 w-11 text-gold/20" />
      <Star className="absolute right-10 top-1/2 h-5 w-5 text-gold/35" />
    </div>
  );
}

/* ---------- falling snow ---------- */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Flake = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  opacity: number;
};

export function FallingSnow({ count = 18 }: { count?: number }) {
  const flakes = useMemo<Flake[]>(() => {
    const rand = mulberry32(231223);
    return Array.from({ length: count }, () => ({
      left: rand() * 100,
      size: 10 + rand() * 16,
      duration: 15 + rand() * 13,
      delay: rand() * 20,
      sway: (rand() - 0.5) * 70,
      opacity: 0.3 + rand() * 0.3,
    }));
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {flakes.map((flake, i) => (
        <span
          key={i}
          className="absolute top-0 text-gold-bright"
          style={
            {
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animation: `fallGold ${flake.duration}s linear infinite`,
              animationDelay: `-${flake.delay}s`,
              "--sway": `${flake.sway}px`,
              "--flake-o": flake.opacity,
            } as React.CSSProperties
          }
        >
          <Snowflake className="h-full w-full" />
        </span>
      ))}
    </div>
  );
}

/* ---------- progress line ---------- */

export function ProgressLine({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center pb-4">
      <div className="h-px w-[min(70vw,48rem)] bg-gold/15">
        <div className="h-px bg-gold/70" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Bauble() {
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
