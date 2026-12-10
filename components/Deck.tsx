"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Ornaments, ProgressLine } from "./Doodles";
import DirtySanta from "./DirtySanta";
import ClueSlide from "./slides/ClueSlide";
import FinaleSlide from "./slides/FinaleSlide";
import IntroSlide from "./slides/IntroSlide";
import RevealSlide from "./slides/RevealSlide";
import TitleSlide from "./slides/TitleSlide";
import {
  clearProgress,
  loadShow,
  makeSlides,
  readIndex,
  readOrder,
  resolveSantas,
  saveProgress,
  type Show,
  type Slide,
} from "@/model";

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen?.()?.catch(() => {});
  else void document.documentElement.requestFullscreen?.()?.catch(() => {});
}

type DirtyStage = "invite" | "thanks";

export default function Deck() {
  const [show, setShow] = useState<Show | null>(null);
  const [order, setOrder] = useState<string[] | null>(null);
  const [santas, setSantas] = useState<Record<string, string> | null>(null);
  const [index, setIndex] = useState(0);
  const [dirty, setDirty] = useState<DirtyStage | null>(null);

  const snapRef = useRef<(() => void) | null>(null);
  const endRef = useRef(0);

  useEffect(() => {
    let alive = true;

    (async () => {
      const data = await loadShow();
      if (!alive) return;

      const names = data.participants.map((p) => p.name);
      const params = new URLSearchParams(window.location.search);

      if (params.has("reset")) {
        window.history.replaceState(null, "", window.location.pathname);
        clearProgress();
      }

      setShow(data);
      setOrder(readOrder(names));
      setSantas(resolveSantas(data.participants));
      setIndex(readIndex());
    })().catch((err) => console.error("Could not load /data.json", err));

    return () => {
      alive = false;
    };
  }, []);

  const slides = useMemo<Slide[] | null>(
    () =>
      show && order && santas ? makeSlides(show, order, santas) : null,
    [show, order, santas],
  );

  const allNames = useMemo(
    () => show?.participants.map((p) => p.name) ?? [],
    [show],
  );

  useEffect(() => {
    endRef.current = slides ? slides.length - 1 : 0;
  }, [slides]);

  // Pick up where the last refresh left off.
  useEffect(() => {
    if (!order || !slides) return;
    saveProgress(order, Math.min(index, slides.length - 1));
  }, [order, slides, index]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.repeat) return;

      const key = event.key;
      const next =
        key === "Enter" ||
        key === " " ||
        key === "Spacebar" ||
        key === "ArrowRight" ||
        key === "ArrowDown" ||
        key === "PageDown";

      // Dirty Santa owns the keyboard while it's on screen.
      if (dirty) {
        if (next) {
          event.preventDefault();
          setDirty((stage) => (stage === "invite" ? "thanks" : null));
          return;
        }
        if (key === "Escape") {
          event.preventDefault();
          setDirty(null);
          return;
        }
        if (key === "f" || key === "F") {
          event.preventDefault();
          toggleFullscreen();
        }
        return;
      }

      if (key === "z" || key === "Z") {
        if (!slides) return;
        event.preventDefault();
        setDirty("invite");
        return;
      }

      if (next) {
        event.preventDefault();
        const snap = snapRef.current;
        if (snap) {
          snapRef.current = null;
          snap();
          return;
        }
        setIndex((i) => Math.min(i + 1, endRef.current));
        return;
      }

      if (
        key === "ArrowLeft" ||
        key === "ArrowUp" ||
        key === "Backspace" ||
        key === "PageUp"
      ) {
        event.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
        return;
      }

      // Someone guessed early — jump straight to this round's reveal.
      if (key === "g" || key === "G") {
        event.preventDefault();
        setIndex((i) => {
          const current = slides?.[i];
          if (!current) return i;
          if (current.kind !== "clue") return i;
          const reveal = slides!.findIndex(
            (s) => s.kind === "reveal" && s.entry === current.entry,
          );
          return reveal >= 0 ? reveal : i;
        });
        return;
      }

      if (key === "f" || key === "F") {
        event.preventDefault();
        toggleFullscreen();
        return;
      }

      if (key === "Home") {
        event.preventDefault();
        setIndex(0);
      }

      if (key === "r" || key === "R") {
        event.preventDefault();
        // A full reload is the point: it re-runs the ?reset path and clears saved progress.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/?reset");
        return;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides, dirty]);

  if (!show || !slides) {
    return <main className="h-dvh w-full bg-ink" />;
  }

  const safeIndex = Math.min(index, slides.length - 1);
  const slide = slides[safeIndex];
  const progress = slides.length > 1 ? safeIndex / (slides.length - 1) : 0;

  const renderSlide = (current: Slide) => {
    switch (current.kind) {
      case "title":
        return <TitleSlide />;
      case "intro":
        return (
          <IntroSlide
            entry={current.entry}
            allNames={allNames}
            snapRef={snapRef}
          />
        );
      case "clue":
        return <ClueSlide entry={current.entry} clueIndex={current.clueIndex} />;
      case "reveal":
        return <RevealSlide entry={current.entry} />;
      case "finale":
        return <FinaleSlide />;
    }
  };

  return (
    <main
      className={
        "relative h-dvh w-full overflow-hidden " +
        (dirty ? "bg-wine" : "bg-ink")
      }
    >
      <Ornaments />

      <div
        key={safeIndex}
        className={
          "relative z-10 h-full w-full" + (dirty ? " invisible" : "")
        }
      >
        {renderSlide(slide)}
      </div>

      {dirty && (
        <div className="absolute inset-0 z-10">
          <DirtySanta stage={dirty} />
        </div>
      )}

      {!dirty && <ProgressLine value={progress} />}

      {dirty ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-7 z-30 flex justify-center px-6 text-[0.55rem] uppercase tracking-[0.22em] text-cream/20">
          <span>Esc — back to the show</span>
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-x-0 bottom-7 z-30 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-6 text-[0.55rem] uppercase tracking-[0.22em] text-cream/20">
          <span>Enter — next</span>
          <span>← — back</span>
          <span>G — skip to reveal</span>
          <span>F — fullscreen</span>
        </div>
      )}
    </main>
  );
}
