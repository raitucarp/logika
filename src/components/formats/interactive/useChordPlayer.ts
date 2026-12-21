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

const ignoreCloseFailure = () => {};

/** A soft triangle wave for each note of the chord. */
const SOFT_TONE: OscillatorOptions = { type: "triangle" };

/**
 * Plays a gentle chord per lyric section and, while playing, moves to the next section on a timer.
 * The audio context is made on first use and closed when the song leaves the page.
 */
export function useChordPlayer(sectionCount: number) {
  const [activeSection, setActiveSection] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const releaseAudioOnLeave = () => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioContextRef.current) audioContextRef.current.close().catch(ignoreCloseFailure);
    };
  };

  useEffect(releaseAudioOnLeave, []);

  function playGentleChord(chordIndex: number) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!audioContextRef.current) audioContextRef.current = new AudioContext();
      const { current: context } = audioContextRef;
      if (context.state === "suspended") context.resume();
      const now = context.currentTime;
      const playChordNote = (frequency: number, noteIndex: number) => {
        const startAt = now + noteIndex * NOTE_STAGGER;
        const oscillator = new OscillatorNode(context, SOFT_TONE);
        const gain = context.createGain();
        oscillator.frequency.setValueAtTime(frequency, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.055, startAt + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.4);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + 2.5);
      };
      forEach(CHORDS[chordIndex % CHORDS.length], playChordNote);
    } catch {
      // Audio is a nicety: a browser that refuses it still shows the lyrics.
    }
  }

  function togglePlay() {
    const whenPlaying = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      setIsPlaying(false);
    };
    const whenPaused = () => {
      setIsPlaying(true);
      /** The section the running timer is on, advanced by the interval below. */
      const playing = { current: activeSection };
      playGentleChord(playing.current);
      const updateInterval = () => {
        playing.current = (playing.current + 1) % sectionCount;
        setActiveSection(playing.current);
        playGentleChord(playing.current);
      };
      timerRef.current = setInterval(updateInterval, SECTION_MILLISECONDS);
    };
    match(isPlaying).with(true, whenPlaying).with(false, whenPaused).exhaustive();
  }

  const playSection = (sectionIndex: number) => {
    setActiveSection(sectionIndex);
    playGentleChord(sectionIndex);
  };

  return { activeSection, isPlaying, togglePlay, playSection };
}
