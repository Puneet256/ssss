"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Ornaments } from "@/components/Doodles";
import {
  alphabetical,
  emptyDirtyEntry,
  loadShow,
  readDirty,
  saveDirty,
  type DirtyConfig,
  type DirtyEntry,
  type Participant,
} from "@/model";

type ClueIndex = 0 | 1 | 2;

export default function DirtySantaAdmin() {
  const [people, setPeople] = useState<Participant[] | null>(null);
  const [config, setConfig] = useState<DirtyConfig>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;

    loadShow()
      .then((data) => {
        if (!alive) return;
        setPeople(alphabetical(data.participants));
        setConfig(readDirty());
        setLoaded(true);
      })
      .catch((err) => console.error("Could not load /data.json", err));

    return () => {
      alive = false;
    };
  }, []);

  // Nothing is written until the saved config has been read back in.
  useEffect(() => {
    if (!loaded) return;
    saveDirty(config);
  }, [config, loaded]);

  const update = (name: string, patch: Partial<DirtyEntry>) => {
    setConfig((current) => {
      const entry = current[name] ?? emptyDirtyEntry();
      return { ...current, [name]: { ...entry, ...patch } };
    });
  };

  const setClue = (name: string, index: ClueIndex, value: string) => {
    setConfig((current) => {
      const entry = current[name] ?? emptyDirtyEntry();
      const clues: [string, string, string] = [...entry.clues];
      clues[index] = value;
      return { ...current, [name]: { ...entry, clues } };
    });
  };

  const marked = people?.filter((person) => config[person.name]?.marked) ?? [];
  const ready = marked.filter((person) => {
    const entry = config[person.name];
    if (!entry) return false;
    return (
      entry.santa.trim().length > 0 &&
      entry.clues.every((clue) => clue.trim().length > 0)
    );
  }).length;

  const clearAll = () => {
    if (
      !window.confirm(
        "Clear every Dirty Santa tick, name and clue? This can't be undone.",
      )
    ) {
      return;
    }
    setConfig({});
  };

  return (
    <main className="relative h-dvh w-full overflow-y-auto bg-ink">
      <Ornaments />

      <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pb-20 pt-8">
        <header className="border-b border-gold/20 pb-6">
          <Link
            href="/"
            className="text-[0.6rem] uppercase tracking-[0.3em] text-brass transition-colors hover:text-gold"
          >
            ← Back to the show
          </Link>

          <h1 className="mt-6 font-display text-[clamp(2rem,5vw,3.2rem)] leading-none text-gold">
            Dirty Santa
          </h1>

          <p className="mt-4 max-w-[40rem] text-sm leading-relaxed text-cream/60">
            Tick everyone who&apos;s getting a dirty gift, type the Santa name
            to show, and write their three vague clues. When you open a ticked
            name, the deck plays those clues, then reveals that name in the
            normal reveal layout. Opening them again plays their real clues.
          </p>

          <p className="mt-3 max-w-[40rem] text-xs leading-relaxed text-cream/35">
            Saved in this browser only — the same browser you&apos;ll run the
            show in. Ticked people without a name and all three clues are
            skipped, so nothing blank reaches the screen.
          </p>

          {marked.length > 0 && (
            <p className="mt-4 text-[0.6rem] uppercase tracking-[0.25em] text-cream/40">
              {marked.length} ticked · {ready} ready
            </p>
          )}
        </header>

        {!people ? (
          <p className="mt-10 text-sm text-cream/40">Loading the list…</p>
        ) : (
          <>
            <ul className="mt-6 flex flex-col gap-2.5">
              {people.map((person) => {
                const entry = config[person.name] ?? emptyDirtyEntry();
                const complete =
                  entry.santa.trim().length > 0 &&
                  entry.clues.every((clue) => clue.trim());

                return (
                  <li
                    key={person.name}
                    className={
                      "border px-4 py-3 transition-colors " +
                      (entry.marked
                        ? "border-gold/40 bg-gold/[0.04]"
                        : "border-gold/12")
                    }
                  >
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={entry.marked}
                        onChange={() =>
                          update(person.name, { marked: !entry.marked })
                        }
                        className="h-4 w-4 shrink-0 accent-gold"
                      />

                      <span
                        className={
                          "font-display text-[clamp(1rem,1.6vw,1.3rem)] " +
                          (entry.marked ? "text-gold-bright" : "text-cream/80")
                        }
                      >
                        {person.name}
                      </span>

                      {entry.marked && !complete && (
                        <span className="ml-auto text-[0.55rem] uppercase tracking-[0.2em] text-naughty">
                          needs name + 3 clues
                        </span>
                      )}
                    </label>

                    {entry.marked && (
                      <div className="mt-3 flex flex-col gap-2 pl-7">
                        <label className="flex items-center gap-2 text-brass">
                          <span className="w-20 shrink-0 text-[0.55rem] uppercase tracking-[0.18em]">
                            Santa name
                          </span>
                          <input
                            type="text"
                            value={entry.santa}
                            onChange={(event) =>
                              update(person.name, { santa: event.target.value })
                            }
                            placeholder="Name shown on the reveal"
                            className="w-full border border-gold/20 bg-ink-2 px-3 py-2 text-sm text-cream/85 placeholder:text-cream/20 focus:border-gold/60 focus:outline-none"
                          />
                        </label>

                        {([0, 1, 2] as const).map((i) => (
                          <label
                            key={i}
                            className="flex items-start gap-2 text-brass"
                          >
                            <span className="mt-2 w-20 shrink-0 text-[0.6rem]">
                              Clue {i + 1}
                            </span>
                            <textarea
                              rows={2}
                              value={entry.clues[i]}
                              onChange={(event) =>
                                setClue(person.name, i, event.target.value)
                              }
                              placeholder={`Dirty clue ${i + 1}`}
                              className="w-full resize-y border border-gold/20 bg-ink-2 px-3 py-2 text-sm leading-snug text-cream/85 placeholder:text-cream/20 focus:border-gold/60 focus:outline-none"
                            />
                          </label>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-gold/20 pt-6">
              <p className="text-[0.55rem] uppercase tracking-[0.22em] text-cream/30">
                Ticks, names and clues save automatically
              </p>

              <button
                type="button"
                onClick={clearAll}
                className="border border-naughty/40 px-4 py-2 text-[0.55rem] uppercase tracking-[0.25em] text-naughty transition-colors hover:border-naughty hover:bg-naughty/10 focus:outline-none focus-visible:ring-1 focus-visible:ring-naughty"
              >
                Clear all
              </button>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
