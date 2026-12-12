"use client";

import React, { useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { GiFilmProjector } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { ExtensionalityComposition } from "./remotion/ExtensionalityComposition";
import { SubsetsComposition } from "./remotion/SubsetsComposition";
import { ImportantSetsComposition } from "./remotion/ImportantSetsComposition";
import { UnionsIntersectionsComposition } from "./remotion/UnionsIntersectionsComposition";

export function RemotionMathFormat({ topic }: { topic: TopicContent }) {
  const playerRef = useRef<PlayerRef>(null);
  const [selectedScene, setSelectedScene] = useState(0);

  const CompositionComponent =
    topic.slug === "ekstensionalitas"
      ? ExtensionalityComposition
      : topic.slug === "himpunan-penting"
      ? ImportantSetsComposition
      : topic.slug === "gabungan-dan-irisan"
      ? UnionsIntersectionsComposition
      : SubsetsComposition;

  function jumpToScene(idx: number) {
    setSelectedScene(idx);
    if (playerRef.current) {
      playerRef.current.seekTo(idx * 110 + 18);
      playerRef.current.play();
    }
  }

  const ui = formatsUi.animation;

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-8">
      <header className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
          <GiFilmProjector className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">{topic.animation.title}</h1>
        <p className="text-sm sm:text-base mt-2" style={{ color: "var(--ink-secondary)" }}>
          <RichMathText text={topic.animation.subtitle} />
        </p>
      </header>

      <div className="paper-card rounded-3xl overflow-hidden p-3 sm:p-5">
        <div className="rounded-2xl overflow-hidden shadow-lg">
          <Player
            ref={playerRef}
            component={CompositionComponent}
            inputProps={{
              scenes: topic.animation.scenes,
              sceneLabels: topic.animation.sceneLabels,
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
              className="rounded-2xl p-3.5 text-left transition-all cursor-pointer hover:-translate-y-0.5"
              style={{
                backgroundColor: selectedScene === idx ? "var(--bg-elevated)" : "var(--bg-canvas)",
                border: `1.5px solid ${selectedScene === idx ? "var(--accent-primary)" : "var(--border-hairline)"}`,
              }}
            >
              <div className="text-[11px] font-mono-code font-bold" style={{ color: "var(--accent-primary)" }}>
                {ui.jumpPrefix} {idx + 1} · {idx * 3.6}s
              </div>
              <div className="text-xs font-semibold mt-1">
                <RichMathText text={label} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
