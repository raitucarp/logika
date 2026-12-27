"use client";

import React, { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { GiFilmProjector } from "react-icons/gi";
import type { TopicAnimation, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { container, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { getTopicComposition } from "./topic-compositions";
import { remotionMath as remotionMathStyles } from "./RemotionMathFormat.styles";
import { map } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";

const ui = formatsUi.animation;
/** Each scene lasts this many frames; a jump lands a little after its start, once the title is in. */
const FRAMES_PER_SCENE = 110;
const SCENE_LEAD_IN_FRAMES = 18;
const SECONDS_PER_SCENE = 3.6;
const PLAYER_SETTINGS = {
  durationInFrames: 330,
  compositionWidth: 960,
  compositionHeight: 540,
  fps: 30,
  controls: true,
  loop: true,
  acknowledgeRemotionLicense: true,
  style: { width: "100%", aspectRatio: "16 / 9" },
} as const;
const CLASS_NAMES = {
  root: container({ width: "5xl", pad: "topSm" }),
  header: "mb-6",
  eyebrow: eyebrow(),
  title: heading({ level: "format", spacing: "normal" }),
  subtitle: text({ leading: "none", className: "mt-2 sm:text-base" }),
  stage: surface({ clip: true, className: "p-3 sm:p-5" }),
  player: "rounded-2xl overflow-hidden shadow-lg",
  scenes: "mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3",
  sceneTime: "font-mono-code text-[11px] font-bold text-primary",
  sceneLabel: "mt-1 text-xs font-semibold",
} as const;

/** Reports every start and stop of the animation, whichever control caused it. */
function usePlaybackReport(playerRef: React.RefObject<PlayerRef | null>) {
  const listenForPlayback = () => {
    const { current: player } = playerRef;
    if (!player) return;
    const reportPlay = () => trackActivity("play");
    const reportPause = () => trackActivity("pause");
    player.addEventListener("play", reportPlay);
    player.addEventListener("pause", reportPause);
    return () => {
      player.removeEventListener("play", reportPlay);
      player.removeEventListener("pause", reportPause);
    };
  };
  useEffect(listenForPlayback, [playerRef]);
}

interface AnimationHeaderProps {
  readonly animation: TopicAnimation;
}

const AnimationHeader = ({ animation: { title, subtitle } }: AnimationHeaderProps) => (
  <header className={CLASS_NAMES.header}>
    <span className={CLASS_NAMES.eyebrow}>
      <GiFilmProjector className={ICON_SIZES.md} /> {ui.eyebrow}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={CLASS_NAMES.subtitle}>
      <RichMathText text={subtitle} />
    </p>
  </header>
);

interface SceneButtonProps {
  readonly label: string;
  readonly index: number;
  readonly isActive: boolean;
  readonly onJump: (index: number) => void;
}

function SceneButton({ label, index, isActive, onJump }: SceneButtonProps) {
  const jumpHere = () => onJump(index);
  return (
    <button type={BUTTON_TYPE} onClick={jumpHere} className={remotionMathStyles.scene({ active: isActive })}>
      <div className={CLASS_NAMES.sceneTime}>
        {ui.jumpPrefix} {index + 1} · {index * SECONDS_PER_SCENE}s
      </div>
      <div className={CLASS_NAMES.sceneLabel}>
        <RichMathText text={label} />
      </div>
    </button>
  );
}

interface RemotionMathFormatProps {
  readonly topic: TopicFor<"animation">;
}

export function RemotionMathFormat({ topic: { slug, animation } }: RemotionMathFormatProps) {
  if (!animation) return null;
  return <AnimationStage slug={slug} animation={animation} />;
}

interface AnimationStageProps extends AnimationHeaderProps {
  readonly slug: string;
}

/** The topic's scenes in a player, with a button to jump to each. */
function AnimationStage({ slug, animation }: AnimationStageProps) {
  const { scenes, sceneLabels, stageLabels } = animation;
  const playerRef = useRef<PlayerRef>(null);
  const [selectedScene, setSelectedScene] = useState(0);
  usePlaybackReport(playerRef);

  const CompositionComponent = getTopicComposition(slug);

  function jumpToScene(index: number) {
    trackActivity("scene_open", { scene_number: index + 1 });
    setSelectedScene(index);
    if (playerRef.current) {
      playerRef.current.seekTo(index * FRAMES_PER_SCENE + SCENE_LEAD_IN_FRAMES);
      playerRef.current.play();
    }
  }

  if (!CompositionComponent) return null;
  const inputProps = { scenes, sceneLabels, stageLabels };
  const renderSceneButton = (label: string, index: number) => (
    <SceneButton key={index} label={label} index={index} isActive={selectedScene === index} onJump={jumpToScene} />
  );
  const sceneButtons = map(sceneLabels, renderSceneButton);

  return (
    <Article className={CLASS_NAMES.root}>
      <AnimationHeader animation={animation} />
      <Box className={CLASS_NAMES.stage}>
        <Box className={CLASS_NAMES.player}>
          <Player ref={playerRef} component={CompositionComponent} inputProps={inputProps} {...PLAYER_SETTINGS} />
        </Box>
        <Box className={CLASS_NAMES.scenes}>{sceneButtons}</Box>
      </Box>
    </Article>
  );
}
