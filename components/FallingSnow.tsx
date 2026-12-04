"use client";

import { useMemo } from "react";
import { Snowflake } from "./Ornaments";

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

/** A handful of gold snowflakes drifting down. Title screen only. */
export default function FallingSnow({ count = 18 }: { count?: number }) {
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
