"use client";

import { map, take } from "lodash-es";
import { Cross, arrowMidIn } from "./prop-scene-kit";
import { MiniGraph } from "./prop-scene-graph";
import { grow } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { at, stallIds, VIEW } from "./prop-loops-scene";
import * as Drawing from "@/components/ui/Drawing";

const BACK_AND_FORTH_SCENE = {
  symmetricMap: { uniqueIdentifier: "sym", x: 70, y: 30, width: 280 },
  antisymmetricMap: { uniqueIdentifier: "anti", x: 530, y: 30, width: 280, stampTone: "gold" },
} as const;

/** Babak 2: every arrow gets a return arrow (symmetric) vs. a return arrow is refused (anti-symmetric). */
export function BackAndForthScene({ frame, labels }: ActionProps) {
  const [first, second, third] = take(stallIds(labels), 3);
  const ids = [first, second, third];
  const cross = arrowMidIn(ids, second, first, 530, 30, 280);
  const symmetricMap = {
    arrows: [
      at(first, second, grow(frame, 5, 22)),
      at(second, first, grow(frame, 22, 40), "teal"),
      at(second, third, grow(frame, 42, 56)),
      at(third, second, grow(frame, 56, 72), "teal"),
    ],
    stampOpacity: grow(frame, 76, 88),
  } as const;
  const antisymmetricMap = {
    arrows: [
      at(first, second, grow(frame, 5, 22)),
      at(second, third, grow(frame, 14, 32)),
      { x: second, y: first, progress: grow(frame, 38, 54), tone: "coral", isDashed: true },
      at(third, third, grow(frame, 70, 86), "teal"),
    ],
    stampOpacity: grow(frame, 88, 100),
  } as const;
  const refusedCrossProgress = grow(frame, 56, 64);
  return (
    <Drawing.Canvas viewBox={VIEW} style={FULL_SIZE}>
      <MiniGraph
        {...BACK_AND_FORTH_SCENE.symmetricMap}
        ids={ids}
        {...symmetricMap}
        title={labels.symmetricTitle}
        stamp={labels.symmetricStamp}
      />
      <MiniGraph
        {...BACK_AND_FORTH_SCENE.antisymmetricMap}
        ids={ids}
        {...antisymmetricMap}
        title={labels.antisymmetricTitle}
        stamp={labels.antisymmetricStamp}
      />
      <Cross centerX={cross.cx} centerY={cross.cy} progress={refusedCrossProgress} />
    </Drawing.Canvas>
  );
}

const CHAINS_SCENE = {
  chainMap: { uniqueIdentifier: "chain", x: 70, y: 30, width: 280, stampTone: "gold" },
  linkMap: { uniqueIdentifier: "conn", x: 530, y: 30, width: 280 },
} as const;

/** Babak 3: a chain earns its shortcut (transitive); every two stalls are linked (connected). */
export function ChainsScene({ frame, labels }: ActionProps) {
  const ids = stallIds(labels);
  const [first, second, third, fourth] = ids;
  const linkOrder: [string, string][] = [
    [first, second],
    [third, second],
    [first, third],
    [fourth, first],
    [second, fourth],
    [third, fourth],
  ];
  const createDrawnLink = ([x, y]: [string, string], index: number) =>
    at(x, y, grow(frame, 5 + index * 11, 16 + index * 11), "teal");
  const drawnLinks = map(linkOrder, createDrawnLink);
  const chainMap = {
    arrows: [
      at(first, second, grow(frame, 5, 22)),
      at(second, third, grow(frame, 22, 40)),
      at(first, third, grow(frame, 48, 70), "gold"),
    ],
    stampOpacity: grow(frame, 74, 86),
  } as const;
  const linkMapStampOpacity = grow(frame, 80, 92);
  return (
    <Drawing.Canvas viewBox={VIEW} style={FULL_SIZE}>
      <MiniGraph
        {...CHAINS_SCENE.chainMap}
        ids={[first, second, third]}
        {...chainMap}
        title={labels.transitiveTitle}
        stamp={labels.transitiveStamp}
      />
      <MiniGraph
        {...CHAINS_SCENE.linkMap}
        ids={ids}
        arrows={drawnLinks}
        title={labels.connectedTitle}
        stamp={labels.connectedStamp}
        stampOpacity={linkMapStampOpacity}
      />
    </Drawing.Canvas>
  );
}
