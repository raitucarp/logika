import React from "react";
import type { TopicContent } from "@/data/topic-schema";
import { getGameBySection } from "@/data/games";
import { IsoGameShell } from "@/components/games/IsoGameShell";
import { container } from "@/components/ui/recipes";

const ROOT_CLASS_NAME = container({ width: "7xl", pad: "topSm" });

/** Format 17: the topic's isometric 3D game (wide canvas, own level map). */
export function GameFormat({ topic }: { readonly topic: TopicContent }) {
  const game = getGameBySection(topic.slug);
  if (!game) return null;
  return (
    <article className={ROOT_CLASS_NAME}>
      <IsoGameShell game={game} />
    </article>
  );
}
