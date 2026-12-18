"use client";

import { useEffect, useRef, useState } from "react";
import { forEach } from "lodash-es";
import { match } from "ts-pattern";

declare global {
  interface Window {
    /** Older Safari only offers the prefixed constructor. */
    webkitAudioContext?: typeof AudioContext;
  }
}

/** Soft triads the song cycles through, one per section, in hertz. */
const CHORDS = [
  [293.66, 369.99, 440.0],
  [246.94, 293.66, 369.99],
  [196.0, 246.94, 293.66],
  [220.0, 277.18, 329.63],
];
const NOTE_STAGGER = 0.08;
const SECTION_MILLISECONDS = 3600;

/**
 * Plays a gentle chord per lyric section and, while playing, moves to the next section on a timer.
 * The audio context is made on first use and closed when the song leaves the page.
 */
export function useChordPlayer(sectionCount: number) {
  const [activeSection, setActiveSection] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  function playGentleChord(chordIndex: number) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const { current: ctx } = audioCtxRef;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      forEach(CHORDS[chordIndex % CHORDS.length], (frequency, noteIdx) => {
        const startAt = now + noteIdx * NOTE_STAGGER;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(frequency, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.055, startAt + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.4);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + 2.5);
      });
    } catch {
      // Audio is a nicety: a browser that refuses it still shows the lyrics.
    }
  }

  function togglePlay() {
    match(isPlaying)
      .with(true, () => {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        setIsPlaying(false);
      })
      .with(false, () => {
        setIsPlaying(true);
        let step = activeSection; // mutable timer state advanced by the interval below
        playGentleChord(step);
        timerRef.current = setInterval(() => {
          step = (step + 1) % sectionCount;
          setActiveSection(step);
          playGentleChord(step);
        }, SECTION_MILLISECONDS);
      })
      .exhaustive();
  }

  const playSection = (sectionIdx: number) => {
    setActiveSection(sectionIdx);
    playGentleChord(sectionIdx);
  };

  return { activeSection, isPlaying, togglePlay, playSection };
}
