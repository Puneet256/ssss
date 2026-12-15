"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Ornaments } from "./Doodles";
import NameList from "./NameList";
import PersonRound, { lastStage } from "./PersonRound";
import TitleSlide from "./slides/TitleSlide";
import {
  DIRTY_KEY,
  PROGRESS_KEY,
  alphabetical,
  chooseDirtySanta,
  clearProgress,
  loadShow,
  readDirty,
  readDirtyPicks,
  readProgress,
  resolveSantas,
  saveDirtyPicks,
  saveProgress,
  type DirtyConfig,
  type DirtyPicks,
  type Entry,
  type PersonProgress,
  type Progress,
  type Show,
} from "@/model";

type Run = {
  name: string;
  /** The vague clues play instead of the real ones. */
  dirty: boolean;
  /** 0–2 clues, 3 prompt (real) or dirty reveal, 4 reveal (real). */
  stage: number;
  /** The fake name shown at the end of a dirty round. */
  dirtySanta: string | null;
};

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen?.()?.catch(() => {});
  else void document.documentElement.requestFullscreen?.()?.catch(() => {});
}

function HintButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pointer-events-auto text-[0.55rem] uppercase tracking-[0.22em] text-cream/30 transition-colors hover:text-gold focus:outline-none focus-visible:text-gold"
    >
      {children}
    </button>
  );
}

export default function Deck() {
  const [show, setShow] = useState<Show | null>(null);
  const [santas, setSantas] = useState<Record<string, string> | null>(null);
  const [dirtyConfig, setDirtyConfig] = useState<DirtyConfig>({});
  const [dirtyPicks, setDirtyPicks] = useState<DirtyPicks>({});
  const [progress, setProgress] = useState<Progress>({});
  const [ready, setReady] = useState(false);

  const [started, setStarted] = useState(false);
  const [selected, setSelected] = useState(0);
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      const data = await loadShow();
      if (!alive) return;

      const params = new URLSearchParams(window.location.search);
      if (params.has("reset")) {
        window.history.replaceState(null, "", window.location.pathname);
        clearProgress();
      }

      setShow(data);
      setSantas(resolveSantas(data.participants));
      setDirtyConfig(readDirty());
      setDirtyPicks(readDirtyPicks());
      setProgress(readProgress());
      setReady(true);
    })().catch((err) => console.error("Could not load /data.json", err));

    return () => {
      alive = false;
    };
  }, []);

  // The admin page writes to the same storage. Keep an open show in step.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === DIRTY_KEY) setDirtyConfig(readDirty());
      if (event.key === PROGRESS_KEY) setProgress(readProgress());
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Only save after the first read, or a blank load would erase the progress.
  useEffect(() => {
    if (!ready) return;
    saveProgress(progress);
  }, [progress, ready]);

  const people = useMemo(
    () => alphabetical(show?.participants ?? []),
    [show],
  );

  const entries = useMemo<Entry[]>(() => {
    if (!show || !santas) return [];
    const participants = new Map(
      show.participants.map((person) => [person.name, person]),
    );
    return people.map((person) => ({
      participant: person,
      santa: participants.get(santas[person.name]) ?? person,
    }));
  }, [show, santas, people]);

  const activeEntry = useMemo(
    () =>
      run ? entries.find((entry) => entry.participant.name === run.name) : null,
    [entries, run],
  );

  const dirtyClues = useMemo(() => {
    if (!run) return ["", "", ""];
    const entry = dirtyConfig[run.name];
    return entry?.clues ?? ["", "", ""];
  }, [dirtyConfig, run]);

  const markProgress = useCallback(
    (name: string, patch: Partial<PersonProgress>) => {
      setProgress((current) => {
        const previous = current[name] ?? { dirtyShown: false, done: false };
        return { ...current, [name]: { ...previous, ...patch } };
      });
    },
    [],
  );

  const start = useCallback(() => setStarted(true), []);

  const openPerson = useCallback(
    (name: string) => {
      if (progress[name]?.done) return;

      const config = dirtyConfig[name];
      const hasDirtyClues =
        config?.marked === true &&
        config.clues.every((clue) => clue.trim().length > 0);

      if (hasDirtyClues && !progress[name]?.dirtyShown) {
        const dirtySanta = chooseDirtySanta(name, dirtyPicks);
        if (dirtySanta) {
          setRun({ name, dirty: true, stage: 0, dirtySanta });
          return;
        }
      }

      // Either not marked, already played, or the fake-name pool is used up.
      setRun({ name, dirty: false, stage: 0, dirtySanta: null });
    },
    [dirtyConfig, dirtyPicks, progress],
  );

  const closeRun = useCallback(() => setRun(null), []);

  const finishRun = useCallback(() => {
    if (!run) return;
    if (run.dirty) markProgress(run.name, { dirtyShown: true });
    else markProgress(run.name, { done: true });
    setRun(null);
  }, [run, markProgress]);

  const advance = useCallback(() => {
    if (!run) return;
    if (run.stage >= lastStage(run.dirty)) {
      finishRun();
      return;
    }

    const nextStage = run.stage + 1;

    // A fake name is only spent once its reveal actually comes up.
    if (
      run.dirty &&
      nextStage === lastStage(true) &&
      run.dirtySanta &&
      dirtyPicks[run.name] !== run.dirtySanta
    ) {
      const next = { ...dirtyPicks, [run.name]: run.dirtySanta };
      setDirtyPicks(next);
      saveDirtyPicks(next);
    }

    setRun({ ...run, stage: nextStage });
  }, [run, finishRun, dirtyPicks]);

  const back = useCallback(() => {
    if (!run) return;
    if (run.stage <= 0) {
      setRun(null);
      return;
    }
    setRun({ ...run, stage: run.stage - 1 });
  }, [run]);

  const skipToReveal = useCallback(() => {
    if (!run || run.dirty) return;
    setRun({ ...run, stage: lastStage(false) });
  }, [run]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.repeat) return;

      const key = event.key;
      const target = event.target as HTMLElement | null;
      const onControl =
        target?.tagName === "BUTTON" ||
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA";

      // Let a focused control handle its own Enter/Space.
      if (onControl && (key === "Enter" || key === " ")) return;

      const next =
        key === "Enter" ||
        key === " " ||
        key === "Spacebar" ||
        key === "ArrowRight" ||
        key === "PageDown";

      const previous =
        key === "ArrowLeft" ||
        key === "ArrowUp" ||
        key === "Backspace" ||
        key === "PageUp";

      if (key === "f" || key === "F") {
        event.preventDefault();
        toggleFullscreen();
        return;
      }

      if (key === "r" || key === "R") {
        event.preventDefault();
        // A full reload is the point: it re-runs the ?reset path.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/?reset");
        return;
      }

      if (!started) {
        if (next) {
          event.preventDefault();
          start();
        }
        return;
      }

      if (run) {
        if (next) {
          event.preventDefault();
          advance();
          return;
        }
        if (previous) {
          event.preventDefault();
          back();
          return;
        }
        if (key === "Escape") {
          event.preventDefault();
          closeRun();
          return;
        }
        if (key === "g" || key === "G") {
          event.preventDefault();
          skipToReveal();
          return;
        }
        return;
      }

      // The list: arrows walk the names, Enter opens one.
      if (key === "ArrowRight" || key === "ArrowDown") {
        event.preventDefault();
        setSelected((i) => Math.min(i + 1, people.length - 1));
        return;
      }
      if (key === "ArrowLeft" || key === "ArrowUp") {
        event.preventDefault();
        setSelected((i) => Math.max(i - 1, 0));
        return;
      }
      if (next) {
        event.preventDefault();
        const person = people[selected];
        if (person) openPerson(person.name);
        return;
      }
      if (key === "Home" || key === "Escape") {
        event.preventDefault();
        setStarted(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    started,
    run,
    people,
    selected,
    start,
    openPerson,
    advance,
    back,
    closeRun,
    skipToReveal,
  ]);

  if (!ready || !show) {
    return <main className="h-dvh w-full bg-ink" />;
  }

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-ink">
      <Ornaments />

      {!started ? (
        <div className="relative z-10 h-full w-full">
          <TitleSlide onStart={start} />
        </div>
      ) : run && activeEntry ? (
        <>
          <div
            key={`${run.name}:${run.dirty ? "dirty" : "real"}:${run.stage}`}
            className="relative z-10 h-full w-full"
          >
            <PersonRound
              entry={activeEntry}
              dirty={run.dirty}
              dirtyClues={dirtyClues}
              dirtySanta={run.dirtySanta}
              stage={run.stage}
            />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-6">
            <HintButton onClick={back}>← Back</HintButton>
            <HintButton onClick={advance}>Next →</HintButton>
            <HintButton onClick={closeRun}>Esc — list</HintButton>
            {!run.dirty && run.stage < lastStage(false) && (
              <HintButton onClick={skipToReveal}>G — reveal</HintButton>
            )}
          </div>
        </>
      ) : (
        <>
          <NameList
            event={show.event}
            people={people}
            progress={progress}
            selected={selected}
            onSelect={setSelected}
            onOpen={openPerson}
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-6">
            <HintButton onClick={() => setStarted(false)}>Title</HintButton>
            <HintButton onClick={toggleFullscreen}>F — fullscreen</HintButton>
            <HintButton
              onClick={() => {
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.assign("/?reset");
              }}
            >
              R — reset
            </HintButton>
          </div>
        </>
      )}
    </main>
  );
}
