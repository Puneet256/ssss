"use client";

import { useEffect, useMemo, useState } from "react";
import { shuffle, type QueueEntry, type SnapRef } from "@/model";

type Props = {
  entry: QueueEntry;
  total: number;
  allNames: string[];
  snapRef: SnapRef;
  onTick: (progress: number) => void;
  onLand: () => void;
};

export default function IntroSlide({
  entry,
  total,
  allNames,
  snapRef,
  onTick,
  onLand,
}: Props) {
  const target = entry.participant.name;
  const [display, setDisplay] = useState("");
  const [landed, setLanded] = useState(false);

  const pool = useMemo(
    () => allNames.filter((name) => !entry.previous.includes(name)),
    [allNames, entry.previous],
  );

  useEffect(() => {
    const timers: number[] = [];
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      setDisplay(target);
      setLanded(true);
      snapRef.current = null;
      onLand();
    };

    if (pool.length <= 1) {
      timers.push(window.setTimeout(finish, 500));
      return () => timers.forEach((id) => clearTimeout(id));
    }

    const others = pool.filter((name) => name !== target);
    const sequence: string[] = [];
    let guard = 0;
    while (sequence.length < 16 && guard < 80) {
      guard++;
      for (const name of shuffle(others)) {
        sequence.push(name);
        if (sequence.length >= 16) break;
      }
    }
    sequence.push(target);

    snapRef.current = finish;

    let i = 0;
    const step = () => {
      if (finished) return;
      setDisplay(sequence[i]);

      if (i === sequence.length - 1) {
        finish();
        return;
      }

      const progress = i / sequence.length;
      onTick(progress);
      i++;
      timers.push(window.setTimeout(step, 55 + Math.pow(progress, 2) * 200));
    };

    timers.push(window.setTimeout(step, 350));

    return () => {
      timers.forEach((id) => clearTimeout(id));
      if (!finished) snapRef.current = null;
    };
  }, [pool, target, snapRef, onTick, onLand]);

  return (
    <section className="flex h-full flex-col items-center justify-center px-8">
      <p className="text-xs uppercase tracking-[0.3em] text-brass">
        Round {entry.round} of {total}
      </p>

      <p className="mt-8 text-sm uppercase tracking-[0.3em] text-cream/60">
        A gift for
      </p>

      <div className="mt-4 flex min-w-[min(82vw,34rem)] items-center justify-center border border-gold/50 bg-ink-2 px-8 py-10">
        <span
          className={
            "font-display text-[clamp(2.4rem,7vw,5.5rem)] leading-none " +
            (landed ? "text-gold" : "text-cream/75")
          }
        >
          {display || "\u00A0"}
        </span>
      </div>

      <p className="mt-6 text-[0.65rem] uppercase tracking-[0.25em] text-brass">
        {landed ? "Enter for clue one" : "Picking…"}
      </p>

      {entry.previous.length > 0 && (
        <p className="mt-10 max-w-[80vw] text-center text-[0.65rem] uppercase tracking-[0.2em] text-cream/25">
          Already gifted: {entry.previous.join(" · ")}
        </p>
      )}
    </section>
  );
}
