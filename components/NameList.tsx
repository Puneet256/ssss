"use client";

import { useEffect, useRef } from "react";
import type { EventInfo, Participant, Progress } from "@/model";

type Props = {
  event: EventInfo;
  people: Participant[];
  progress: Progress;
  selected: number;
  onSelect: (index: number) => void;
  onOpen: (name: string) => void;
};

/**
 * The alphabetical list. A dirty mark must never show here — everyone gets the
 * same tile until the round itself starts.
 */
export default function NameList({
  event,
  people,
  progress,
  selected,
  onSelect,
  onOpen,
}: Props) {
  const tiles = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    tiles.current[selected]?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const opened = people.filter((person) => progress[person.name]?.done).length;

  return (
    <section className="relative z-10 mx-auto flex h-full w-full max-w-[min(94vw,70rem)] flex-col overflow-y-auto px-4 pb-16 pt-4">
      <div className="my-auto w-full">
        <header className="border-b border-gold/20 pb-4">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div>
              <p className="text-[0.6rem] uppercase tracking-[0.4em] text-brass">
                {event.date} · {event.venue}
              </p>
              <h1 className="mt-2 font-display text-[clamp(1.7rem,3.4vw,2.7rem)] leading-none text-cream">
                Pick a <span className="text-gold">name</span>
              </h1>
            </div>

            <p className="text-[0.6rem] uppercase tracking-[0.28em] text-cream/35">
              {opened} of {people.length} opened
            </p>
          </div>
        </header>

        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {people.map((person, i) => {
            const done = progress[person.name]?.done === true;

            return (
              <button
                key={person.name}
                ref={(node) => {
                  tiles.current[i] = node;
                }}
                type="button"
                disabled={done}
                aria-label={
                  done ? `${person.name} — already opened` : person.name
                }
                onClick={() => {
                  onSelect(i);
                  onOpen(person.name);
                }}
                onFocus={() => onSelect(i)}
                className={
                  "min-h-[3.5rem] border px-3 py-3 text-center font-display text-[clamp(1rem,1.6vw,1.35rem)] leading-tight transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-gold " +
                  (done
                    ? "cursor-not-allowed border-gold/10 text-cream/25 line-through decoration-brass/50"
                    : selected === i
                      ? "border-gold bg-gold/10 text-gold-bright"
                      : "border-gold/20 text-cream/85 hover:border-gold/60 hover:bg-gold/5 hover:text-cream")
                }
              >
                {person.name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
