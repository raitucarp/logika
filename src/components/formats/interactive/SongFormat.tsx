"use client";

import React from "react";
import { GiMusicalNotes } from "react-icons/gi";
import { PiPlayFill, PiPauseFill } from "react-icons/pi";
import type { SongSection, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, heading } from "@/components/ui/recipes";
import { useChordPlayer } from "./useChordPlayer";
import { song as s } from "./SongFormat.styles";

const ui = formatsUi.song;

interface LyricSectionProps {
  readonly section: SongSection;
  readonly isActive: boolean;
  readonly onPlay: () => void;
}

function LyricSection({ section: { label, lines }, isActive, onPlay }: LyricSectionProps) {
  const lyricLines = lines.map((line, lIdx) => <p key={lIdx}>{line}</p>);
  return (
    <div onClick={onPlay} className={s.section({ active: isActive })}>
      <div className="mb-2.5">
        <span className={s.label()}>{label}</span>
      </div>
      <div className={s.lines()}>{lyricLines}</div>
    </div>
  );
}

export function SongFormat({ topic }: { readonly topic: TopicContent }) {
  const { song } = topic;
  const { sections, gradientFrom, gradientTo, coverImage, title, album, artist, tempo, keySignature } = song;
  const { activeSection, isPlaying, togglePlay, playSection } = useChordPlayer(sections.length);
  const backgroundStyle = { background: `linear-gradient(145deg, ${gradientFrom} 0%, ${gradientTo} 65%, #11161f 100%)` };
  const playIcon = isPlaying ? <PiPauseFill className="h-4 w-4" /> : <PiPlayFill className="h-4 w-4" />;
  const playLabel = isPlaying ? ui.pauseLabel : ui.playLabel;
  const lyricSections = sections.map((section, idx) => {
    const playThisSection = () => playSection(idx);
    return <LyricSection key={idx} section={section} isActive={idx === activeSection} onPlay={playThisSection} />;
  });

  return (
    <article className={container({ width: "5xl", pad: "topSm" })}>
      <div className="overflow-hidden rounded-[2rem] text-white shadow-xl" style={backgroundStyle}>
        <div className={s.hero()}>
          <div className="md:col-span-4">
            <img src={coverImage} alt={title} className={s.cover()} />
          </div>
          <div className="space-y-3 md:col-span-8">
            <span className={s.kicker()}>
              <GiMusicalNotes className="h-4 w-4" /> {ui.eyebrowPrefix} · {album}
            </span>
            <h1 className={heading({ level: "format", className: "leading-tight" })}>{title}</h1>
            <p className="text-sm text-white/80">
              {artist} · {tempo} · {ui.keyPrefix} {keySignature}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <button type="button" onClick={togglePlay} className={s.play()}>
                {playIcon}
                {playLabel}
              </button>
              <span className="text-xs text-white/75">{ui.hintText}</span>
            </div>
          </div>
        </div>

        <div className={s.lyrics()}>{lyricSections}</div>
      </div>
    </article>
  );
}
