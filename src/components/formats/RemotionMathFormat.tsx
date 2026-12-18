"use client";

import React, { useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { GiFilmProjector } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { container, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { getTopicModule } from "./topic-modules";
import { remotionMath as s } from "./RemotionMathFormat.styles";

const ui = formatsUi.animation;
/** Each scene lasts this many frames; a jump lands a little after its start, once the title is in. */
const FRAMES_PER_SCENE = 110;
const SCENE_LEAD_IN_FRAMES = 18;
const SECONDS_PER_SCENE = 3.6;
const PLAYER_STYLE = { width: "100%", aspectRatio: "16 / 9" };

interface SceneButtonProps {
  readonly label: string;
  readonly idx: number;
  readonly isActive: boolean;
  readonly onJump: (idx: number) => void;
}

function SceneButton({ label, idx, isActive, onJump }: SceneButtonProps) {
  const jumpHere = () => onJump(idx);
  return (
    <button type="button" onClick={jumpHere} className={s.scene({ active: isActive })}>
      <div className="font-mono-code text-[11px] font-bold text-primary">
        {ui.jumpPrefix} {idx + 1} · {idx * SECONDS_PER_SCENE}s
      </div>
      <div className="mt-1 text-xs font-semibold">
        <RichMathText text={label} />
      </div>
    </button>
  );
}

export function RemotionMathFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, animation } = topic;
  const { title, subtitle, scenes, sceneLabels, stageLabels } = animation;
  const playerRef = useRef<PlayerRef>(null);
  const [selectedScene, setSelectedScene] = useState(0);

  const CompositionComponent = getTopicModule(slug)?.Composition;

  function jumpToScene(idx: number) {
    setSelectedScene(idx);
    if (playerRef.current) {
      playerRef.current.seekTo(idx * FRAMES_PER_SCENE + SCENE_LEAD_IN_FRAMES);
      playerRef.current.play();
    }
  }

  if (!CompositionComponent) return null;
  const inputProps = { scenes, sceneLabels, stageLabels };
  const sceneButtons = sceneLabels.map((label, idx) => (
    <SceneButton key={idx} label={label} idx={idx} isActive={selectedScene === idx} onJump={jumpToScene} />
  ));

  return (
    <article className={container({ width: "5xl", pad: "topSm" })}>
      <header className="mb-6">
        <span className={eyebrow()}>
          <GiFilmProjector className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className={heading({ level: "format", spacing: "normal" })}>{title}</h1>
        <p className={text({ leading: "none", className: "mt-2 sm:text-base" })}>
          <RichMathText text={subtitle} />
        </p>
      </header>

      <div className={surface({ clip: true, className: "p-3 sm:p-5" })}>
        <div className="rounded-2xl overflow-hidden shadow-lg">
          <Player
            ref={playerRef}
            component={CompositionComponent}
            inputProps={inputProps}
            durationInFrames={330}
            compositionWidth={960}
            compositionHeight={540}
            fps={30}
            controls
            loop
            acknowledgeRemotionLicense
            style={PLAYER_STYLE}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">{sceneButtons}</div>
      </div>
    </article>
  );
}
