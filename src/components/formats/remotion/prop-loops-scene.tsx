"use client";

import { map, split, take } from "lodash-es";
import { MiniGraph } from "./prop-scene-graph";
import { grow, type SceneArrow } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderLoopPanelInput {
  title: string;
  arrows: SceneArrow[];
  stamp: string;
  tone: "gold" | "teal" | "coral";
}

export const VIEW = "0 0 880 330";

export const stallIds = ({ stalls }: StageLabels) => split(stalls ?? "", ",");

export const at = (x: string, y: string, progress: number, tone?: SceneArrow["tone"]): SceneArrow => ({
  x,
  y,
  progress,
  tone,
});

const LOOPS_SCENE_LOOP_PANEL = { y: 40, width: 240 } as const;

/** Babak 1: every stall loops (reflexive), some do (neither), none do (irreflexive). */
export function LoopsScene({ frame, labels }: ActionProps) {
  const [first, second, third] = take(stallIds(labels), 3);
  const ids = [first, second, third];
  const createLoopLink = (id: string, index: number) =>
    at(id, id, grow(frame, 10 + index * 12, 26 + index * 12), "teal");
  const panels = [
    {
      title: labels.reflexiveTitle,
      stamp: labels.reflexiveStamp,
      tone: "teal" as const,
      arrows: [at(first, second, 1), at(second, third, 1), ...map(ids, createLoopLink)],
    },
    {
      title: labels.mixedTitle,
      stamp: labels.mixedStamp,
      tone: "gold" as const,
      arrows: [at(first, second, 1), at(third, first, 1), at(first, first, grow(frame, 30, 46), "gold")],
    },
    {
      title: labels.irreflexiveTitle,
      stamp: labels.irreflexiveStamp,
      tone: "coral" as const,
      arrows: [at(first, second, 1), at(second, third, 1), at(third, first, 1)],
    },
  ];
  const renderLoopPanel = ({ title, arrows, stamp, tone }: RenderLoopPanelInput, index: number) => {
    const loopPanel = {
      uniqueIdentifier: `loops-${index}`,
      x: 30 + index * 290,
      stampOpacity: grow(frame, 62 + index * 8, 74 + index * 8),
    };
    const panelKey = title ?? index;
    return (
      <MiniGraph
        key={panelKey}
        {...loopPanel}
        ids={ids}
        arrows={arrows}
        {...LOOPS_SCENE_LOOP_PANEL}
        title={title}
        stamp={stamp}
        stampTone={tone}
      />
    );
  };
  const loopPanels = map(panels, renderLoopPanel);
  return (
    <Drawing.Canvas viewBox={VIEW} style={FULL_SIZE}>
      {loopPanels}
    </Drawing.Canvas>
  );
}
