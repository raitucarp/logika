import React from "react";
import type { TopicContent } from "@/data/topic-schema";
import { getGameBySection } from "@/data/games";
import { LazyIsometricGameShell } from "@/components/formats/lazy-formats";
import { container } from "@/components/ui/recipes";
import { Article } from "@/components/ui/Blocks";

const ROOT_CLASS_NAME = container({ width: "7xl", pad: "topSm" });

interface GameFormatProps {
  readonly topic: TopicContent;
}

/** Format 17: the topic's isometric 3D game (wide canvas, own level map). */
export function GameFormat({ topic }: GameFormatProps) {
  const game = getGameBySection(topic.slug);
  if (!game) return null;
  return (
    <Article className={ROOT_CLASS_NAME}>
      <LazyIsometricGameShell game={game} />
    </Article>
  );
}
