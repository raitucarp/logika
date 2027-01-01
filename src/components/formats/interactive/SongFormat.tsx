"use client";

import React from "react";
import { GiMusicalNotes } from "react-icons/gi";
import { PiPlayFill, PiPauseFill } from "react-icons/pi";
import type { SongSection, TopicContent, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { container, heading } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { useChordPlayer } from "./useChordPlayer";
import { song as songStyles } from "./SongFormat.styles";
import { map } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";
import { TopicImage } from "@/components/preview/TopicImage";

const ui = formatsUi.song;
const CLASS_NAMES = {
  root: container({ width: "5xl", pad: "topSm" }),
  sheet: "overflow-hidden rounded-[2rem] text-white shadow-xl",
  coverColumn: "md:col-span-4",
  words: "space-y-3 md:col-span-8",
  title: heading({ level: "format", className: "leading-tight" }),
  credits: "text-sm text-white/80",
  player: "flex flex-wrap items-center gap-3 pt-3",
  hint: "text-xs text-white/75",
  labelRow: "mb-2.5",
} as const;

type Song = TopicContent["song"];

interface LyricSectionProps {
  readonly section: SongSection;
  readonly isActive: boolean;
  readonly onPlay: () => void;
}

const renderLyricLine = (line: string, lineIndex: number) => <p key={lineIndex}>{line}</p>;

function LyricSection({ section: { label, lines }, isActive, onPlay }: LyricSectionProps) {
  const lyricLines = map(lines, renderLyricLine);
  return (
    <div onClick={onPlay} className={songStyles.section({ active: isActive })}>
      <div className={CLASS_NAMES.labelRow}>
        <span className={songStyles.label()}>{label}</span>
      </div>
      <div className={songStyles.lines()}>{lyricLines}</div>
    </div>
  );
}

interface PlayerControlsProps {
  readonly isPlaying: boolean;
  readonly onTogglePlay: () => void;
}

function PlayerControls({ isPlaying, onTogglePlay }: PlayerControlsProps) {
  const PlayIcon = isPlaying ? PiPauseFill : PiPlayFill;
  const playLabel = isPlaying ? ui.pauseLabel : ui.playLabel;
  return (
    <div className={CLASS_NAMES.player}>
      <button type={BUTTON_TYPE} onClick={onTogglePlay} className={songStyles.play()}>
        <PlayIcon className={ICON_SIZES.md} />
        {playLabel}
      </button>
      <span className={CLASS_NAMES.hint}>{ui.hintText}</span>
    </div>
  );
}

type SongHeroProps = PlayerControlsProps & { readonly song: Song };

/** The song's cover, title and credits, with its play button. */
const SongHero = ({ song, ...playerControls }: SongHeroProps) => (
  <div className={songStyles.hero()}>
    <div className={CLASS_NAMES.coverColumn}>
      <TopicImage source={song.coverImage} fallbackAlt={song.title} className={songStyles.cover()} />
    </div>
    <div className={CLASS_NAMES.words}>
      <span className={songStyles.kicker()}>
        <GiMusicalNotes className={ICON_SIZES.md} /> {ui.eyebrowPrefix} · {song.album}
      </span>
      <h1 className={CLASS_NAMES.title}>{song.title}</h1>
      <p className={CLASS_NAMES.credits}>
        {song.artist} · {song.tempo} · {ui.keyPrefix} {song.keySignature}
      </p>
      <PlayerControls {...playerControls} />
    </div>
  </div>
);

interface SongFormatProps {
  readonly topic: TopicFor<"song">;
}

/** The topic as a song whose chords play section by section. */
export function SongFormat({ topic: { song } }: SongFormatProps) {
  const { sections, gradientFrom, gradientTo } = song;
  const { activeSection, isPlaying, togglePlay, playSection } = useChordPlayer(sections.length);
  const handleTogglePlay = () => {
    trackActivity(isPlaying ? "pause" : "play", { section_number: activeSection + 1 });
    togglePlay();
  };
  const backgroundStyle = {
    background: `linear-gradient(145deg, ${gradientFrom} 0%, ${gradientTo} 65%, #11161f 100%)`,
  };
  const renderLyricSection = (section: SongSection, index: number) => {
    const isActive = index === activeSection;
    const playThisSection = () => {
      trackActivity("section_play", { section_number: index + 1, section_label: section.label });
      playSection(index);
    };
    return <LyricSection key={index} section={section} isActive={isActive} onPlay={playThisSection} />;
  };
  const lyricSections = map(sections, renderLyricSection);

  return (
    <Article className={CLASS_NAMES.root}>
      <Box className={CLASS_NAMES.sheet} style={backgroundStyle}>
        <SongHero song={song} isPlaying={isPlaying} onTogglePlay={handleTogglePlay} />
        <Box className={songStyles.lyrics()}>{lyricSections}</Box>
      </Box>
    </Article>
  );
}
