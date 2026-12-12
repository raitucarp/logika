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

export function RemotionMathFormat({ topic }: { topic: TopicContent }) {
  const playerRef = useRef<PlayerRef>(null);
  const [selectedScene, setSelectedScene] = useState(0);

  const CompositionComponent = getTopicModule(topic.slug)?.Composition;

  function jumpToScene(idx: number) {
    setSelectedScene(idx);
    if (playerRef.current) {
      playerRef.current.seekTo(idx * 110 + 18);
      playerRef.current.play();
    }
  }

  const ui = formatsUi.animation;
  if (!CompositionComponent) return null;

  return (
    <article className={container({ width: "5xl", pad: "topSm" })}>
      <header className="mb-6">
        <span className={eyebrow()}>
          <GiFilmProjector className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className={heading({ level: "format", spacing: "normal" })}>{topic.animation.title}</h1>
        <p className={text({ leading: "none", className: "mt-2 sm:text-base" })}>
          <RichMathText text={topic.animation.subtitle} />
        </p>
      </header>

      <div className={surface({ clip: true, className: "p-3 sm:p-5" })}>
        <div className="rounded-2xl overflow-hidden shadow-lg">
          <Player
            ref={playerRef}
            component={CompositionComponent}
            inputProps={{
              scenes: topic.animation.scenes,
              sceneLabels: topic.animation.sceneLabels,
              stageLabels: topic.animation.stageLabels,
            }}
            durationInFrames={330}
            compositionWidth={960}
            compositionHeight={540}
            fps={30}
            controls
            loop
            acknowledgeRemotionLicense
            style={{ width: "100%", aspectRatio: "16 / 9" }}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {topic.animation.sceneLabels.map((label, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToScene(idx)}
              className={s.scene({ active: selectedScene === idx })}
            >
              <div className="font-mono-code text-[11px] font-bold text-primary">
                {ui.jumpPrefix} {idx + 1} · {idx * 3.6}s
              </div>
              <div className="mt-1 text-xs font-semibold">
                <RichMathText text={label} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
