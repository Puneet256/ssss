"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Ornaments, ProgressLine } from "./Doodles";
import ClueSlide from "./slides/ClueSlide";
import FinaleSlide from "./slides/FinaleSlide";
import GuessSlide from "./slides/GuessSlide";
import IntroSlide from "./slides/IntroSlide";
import RevealSlide from "./slides/RevealSlide";
import TitleSlide from "./slides/TitleSlide";
import {
  clearProgress,
  loadShow,
  makeSlides,
  readIndex,
  readOrder,
  saveProgress,
  type Show,
  type Slide,
} from "@/model";

/* ---------- sound: a tick while spinning, a chime when a name lands ---------- */

let audio: AudioContext | null = null;
let audioOn = false;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audio) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    audio = new Ctor();
  }
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

function enableSound(on: boolean) {
  audioOn = on;
  if (on) context();
}

function tick(progress: number) {
  if (!audioOn) return;
  const c = context();
  if (!c) return;

  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();

  osc.type = "square";
  osc.frequency.setValueAtTime(1500 - progress * 500, t);
  osc.frequency.exponentialRampToValueAtTime(620, t + 0.028);

  const level = 0.02 + progress * 0.03;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(level, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.06);
}

function chime() {
  if (!audioOn) return;
  const c = context();
  if (!c) return;

  const t0 = c.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const t = t0 + i * 0.075;
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.085, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);

    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.9);
  });
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    void document.exitFullscreen?.()?.catch(() => {});
  } else {
    void document.documentElement.requestFullscreen?.()?.catch(() => {});
  }
}

export default function Deck() {
  const [show, setShow] = useState<Show | null>(null);
  const [order, setOrder] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [sound, setSound] = useState(false);

  const snapRef = useRef<(() => void) | null>(null);
  const endRef = useRef(0);
  const soundRef = useRef(false);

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
      setIndex(readIndex());
    })().catch((err) => console.error("Could not load /data.json", err));

    return () => {
      alive = false;
    };
  }, []);

  const slides = useMemo<Slide[] | null>(
    () => (show && order ? makeSlides(show, order) : null),
    [show, order],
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

      const key = event.key;

      if (
        key === "Enter" ||
        key === " " ||
        key === "Spacebar" ||
        key === "ArrowRight" ||
        key === "ArrowDown" ||
        key === "PageDown"
      ) {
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
          if (current.kind !== "clue" && current.kind !== "guess") return i;
          const reveal = slides!.findIndex(
            (s) => s.kind === "reveal" && s.entry === current.entry,
          );
          return reveal >= 0 ? reveal : i;
        });
        return;
      }

      if (key === "m" || key === "M") {
        soundRef.current = !soundRef.current;
        setSound(soundRef.current);
        enableSound(soundRef.current);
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
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides]);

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
            total={show.participants.length}
            allNames={allNames}
            snapRef={snapRef}
            onTick={tick}
            onLand={chime}
          />
        );
      case "clue":
        return <ClueSlide entry={current.entry} clueIndex={current.clueIndex} />;
      case "guess":
        return <GuessSlide entry={current.entry} />;
      case "reveal":
        return <RevealSlide entry={current.entry} />;
      case "finale":
        return <FinaleSlide event={show.event} />;
    }
  };

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-ink">
      <Ornaments />

      <div key={safeIndex} className="relative z-10 h-full w-full">
        {renderSlide(slide)}
      </div>

      <ProgressLine value={progress} />

      <div className="pointer-events-none absolute inset-x-0 bottom-7 z-30 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-6 text-[0.55rem] uppercase tracking-[0.22em] text-cream/20">
        <span>Enter — next</span>
        <span>← — back</span>
        <span>G — skip to reveal</span>
        <span>M — sound{sound ? " on" : ""}</span>
        <span>F — fullscreen</span>
      </div>
    </main>
  );
}
