"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ProgressRail from "./ProgressRail";
import Ornaments from "./Ornaments";
import ClueSlide from "./slides/ClueSlide";
import FinaleSlide from "./slides/FinaleSlide";
import GuessSlide from "./slides/GuessSlide";
import IntroSlide from "./slides/IntroSlide";
import RevealSlide from "./slides/RevealSlide";
import TitleSlide from "./slides/TitleSlide";
import {
  buildSlides,
  isPermutation,
  shuffle,
  signatureOf,
  validate,
} from "@/lib/deck";
import { setAudioEnabled } from "@/lib/sound";
import type { Participant, SSSSData, Slide } from "@/lib/types";

const STATE_KEY = "ssss.deck.v1";

type SavedState = {
  signature: string;
  order: string[];
  index: number;
};

function toggleFullscreen() {
  if (typeof document === "undefined") return;
  if (document.fullscreenElement) {
    void document.exitFullscreen?.()?.catch(() => {});
  } else {
    void document.documentElement.requestFullscreen?.()?.catch(() => {});
  }
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <main className="flex h-dvh w-full items-center justify-center bg-ink px-8">
      <div className="w-full max-w-xl border border-pom/50 p-8">
        <p className="text-xs uppercase tracking-[0.3em] text-pom">
          data.json problem
        </p>
        <h1 className="mt-4 font-display text-3xl text-cream">
          The deck can&apos;t start
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-cream/70">{message}</p>
        <p className="mt-6 text-[0.6rem] uppercase tracking-[0.25em] text-cream/30">
          Fix public/data.json and refresh
        </p>
      </div>
    </main>
  );
}

export default function Deck() {
  const [data, setData] = useState<SSSSData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [sound, setSound] = useState(false);

  const snapRef = useRef<(() => void) | null>(null);
  const maxIndexRef = useRef(0);
  const soundRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch("/data.json", { cache: "no-store" });
        if (!response.ok) {
          throw new Error(
            `Could not load /data.json (HTTP ${response.status}). Is the file in public/?`,
          );
        }

        const raw: unknown = await response.json();
        if (cancelled) return;

        const result = validate(raw);
        if (!result.ok) {
          setError(result.error);
          return;
        }

        const parsed = result.data;
        const names = parsed.participants.map((p) => p.name);
        const signature = signatureOf(parsed);
        const params = new URLSearchParams(window.location.search);
        const wantsReset = params.has("reset");

        if (wantsReset) {
          window.history.replaceState(null, "", window.location.pathname);
        }

        let saved: SavedState | null = null;
        if (!wantsReset) {
          try {
            const stored = localStorage.getItem(STATE_KEY);
            if (stored) saved = JSON.parse(stored) as SavedState;
          } catch {
            saved = null;
          }
        } else {
          try {
            localStorage.removeItem(STATE_KEY);
          } catch {
            /* ignore */
          }
        }

        if (
          saved &&
          saved.signature === signature &&
          isPermutation(saved.order, names)
        ) {
          setOrder(saved.order);
          setIndex(Math.max(0, Math.floor(Number(saved.index) || 0)));
        } else {
          setOrder(shuffle(names));
          setIndex(0);
        }

        setData(parsed);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load /data.json.",
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const slides = useMemo<Slide[] | null>(() => {
    if (!data || !order) return null;
    const byName = new Map(data.participants.map((p) => [p.name, p]));
    const queue = order
      .map((name) => byName.get(name))
      .filter((p): p is Participant => p !== undefined);
    if (queue.length === 0) return null;
    return buildSlides(data, queue);
  }, [data, order]);

  const allNames = useMemo(
    () => data?.participants.map((p) => p.name) ?? [],
    [data],
  );

  useEffect(() => {
    maxIndexRef.current = slides ? slides.length - 1 : 0;
  }, [slides]);

  // Keep the running order and position across refreshes.
  useEffect(() => {
    if (!data || !order || !slides) return;
    const clamped = Math.min(index, slides.length - 1);
    const payload: SavedState = {
      signature: signatureOf(data),
      order,
      index: clamped,
    };
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(payload));
    } catch {
      /* ignore */
    }
  }, [data, order, slides, index]);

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
        setIndex((i) => Math.min(i + 1, maxIndexRef.current));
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
        setAudioEnabled(soundRef.current);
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

  if (error) return <ErrorScreen message={error} />;

  if (!data || !slides) {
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
            total={data.participants.length}
            allNames={allNames}
            snapRef={snapRef}
          />
        );
      case "clue":
        return <ClueSlide entry={current.entry} clueIndex={current.clueIndex} />;
      case "guess":
        return <GuessSlide entry={current.entry} />;
      case "reveal":
        return <RevealSlide entry={current.entry} />;
      case "finale":
        return <FinaleSlide event={data.event} />;
    }
  };

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-ink">
      <Ornaments />

      <div key={safeIndex} className="relative z-10 h-full w-full">
        {renderSlide(slide)}
      </div>

      <ProgressRail value={progress} />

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
