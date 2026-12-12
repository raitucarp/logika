"use client";

import React, { useEffect, useRef, useState } from "react";
import { GiMusicalNotes } from "react-icons/gi";
import { PiPlayFill, PiPauseFill } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, heading } from "@/components/ui/recipes";
import { song as s } from "./SongFormat.styles";

const CHORDS = [
  [293.66, 369.99, 440.0],
  [246.94, 293.66, 369.99],
  [196.0, 246.94, 293.66],
  [220.0, 277.18, 329.63],
];

export function SongFormat({ topic }: { topic: TopicContent }) {
  const { song } = topic;
  const ui = formatsUi.song;
  const [activeSec, setActiveSec] = useState(0);
  const [simPlaying, setSimPlaying] = useState(false);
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
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      CHORDS[chordIndex % CHORDS.length].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.0001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.055, now + i * 0.08 + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 2.5);
      });
    } catch {
      // ignore
    }
  }

  function togglePlay() {
    if (simPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      setSimPlaying(false);
    } else {
      setSimPlaying(true);
      let step = activeSec;
      playGentleChord(step);
      timerRef.current = setInterval(() => {
        step = (step + 1) % song.sections.length;
        setActiveSec(step);
        playGentleChord(step);
      }, 3600);
    }
  }

  return (
    <article className={container({ width: "5xl", pad: "topSm" })}>
      <div className="overflow-hidden rounded-[2rem] text-white shadow-xl" style={{ background: `linear-gradient(145deg, ${song.gradientFrom} 0%, ${song.gradientTo} 65%, #11161f 100%)` }}>
        <div className={s.hero()}>
          <div className="md:col-span-4">
            <img src={song.coverImage} alt={song.title} className={s.cover()} />
          </div>
          <div className="space-y-3 md:col-span-8">
            <span className={s.kicker()}>
              <GiMusicalNotes className="h-4 w-4" /> {ui.eyebrowPrefix} · {song.album}
            </span>
            <h1 className={heading({ level: "format", className: "leading-tight" })}>{song.title}</h1>
            <p className="text-sm text-white/80">{song.artist} · {song.tempo} · {ui.keyPrefix} {song.keySignature}</p>
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <button type="button" onClick={togglePlay} className={s.play()}>
                {simPlaying ? <PiPauseFill className="h-4 w-4" /> : <PiPlayFill className="h-4 w-4" />}
                {simPlaying ? ui.pauseLabel : ui.playLabel}
              </button>
              <span className="text-xs text-white/75">{ui.hintText}</span>
            </div>
          </div>
        </div>

        <div className={s.lyrics()}>
          {song.sections.map((sec, idx) => (
            <div
              key={idx}
              onClick={() => { setActiveSec(idx); playGentleChord(idx); }}
              className={s.section({ active: idx === activeSec })}
            >
              <div className="mb-2.5">
                <span className={s.label()}>{sec.label}</span>
              </div>
              <div className={s.lines()}>
                {sec.lines.map((line, lIdx) => <p key={lIdx}>{line}</p>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
