"use client";

import React from "react";
import { find, map, max } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { MiniChain, list } from "./chain-scene-kit-parts";
import { CHAIN_VIEW, HUE, pairsOf, rowY } from "./chain-scene-mini-chain";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const X = 120;
const Y = 92;
const SPAN = 190;
const GAP = 50;

const CHAIN_SCENE = {
  directArrow: { pathLength: 1, strokeDasharray: "1", stroke: HUE.gold, strokeWidth: "3", fill: "none" },
  assignment: { x: 640, fill: HUE.ink, fontSize: "19" },
  chain: { uniqueIdentifier: "chn-chain", x: X, y: Y, span: SPAN, gap: GAP },
  compositeText: { x: X + SPAN, y: 20, textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
  listingText: { x: 440, y: 318, textAnchor: "middle", fill: HUE.ink, fontSize: "17" },
} as const;

/** Babak 1: the arrows of f, then of g, are drawn; then each walk is replaced by one direct arrow of g ∘ f. */
export function ChainScene({ frame, labels }: ActionProps) {
  const first = list(labels.a, "a,b,c,d");
  const second = list(labels.b, "p,q,r");
  const third = list(labels.c, "u,v");
  const firstPairs = pairsOf(first, list(labels.fValues, "p,p,q,r"));
  const secondPairs = pairsOf(second, list(labels.gValues, "u,v,v"));
  const rows = max([first.length, second.length, third.length, 1]) ?? 1;
  const zOf = (x: string) => find(secondPairs, { x: find(firstPairs, { x })?.y ?? "" })?.y ?? "";
  const direct = grow(frame, 58, 80);
  const renderDirectArrow = (x: string) => {
    const [y1, y2] = [rowY(rows, first, x, Y, GAP), rowY(rows, third, zOf(x), Y, GAP)];
    const arrowHead = direct > 0.96 ? "url(#chn-chain-gold)" : undefined;
    const directArrowKey = `d-${x}`;
    const directArrow = {
      d: `M${X + 15} ${y1} C${X + SPAN * 0.7} ${y1 - 50} ${X + SPAN * 1.3} ${y2 - 50} ${X + 2 * SPAN - 19} ${y2}`,
      strokeDashoffset: 1 - direct,
    };
    return <Drawing.Path key={directArrowKey} {...directArrow} {...CHAIN_SCENE.directArrow} markerEnd={arrowHead} />;
  };

  const directArrows = map(first, renderDirectArrow);
  const renderAssignmentLine = (x: string, index: number) => {
    const assignmentKey = `w-${x}`;
    const assignment = { y: 110 + index * 34, opacity: grow(frame, 62 + index * 6, 70 + index * 6) };
    return (
      <Drawing.Text key={assignmentKey} {...CHAIN_SCENE.assignment} {...assignment}>
        {`${x} → ${find(firstPairs, { x })?.y ?? ""} → ${zOf(x)}`}
      </Drawing.Text>
    );
  };
  const assignmentLines = map(first, renderAssignmentLine);
  const chain = { firstProgress: grow(frame, 6, 30), secondProgress: grow(frame, 30, 54), fade: 1 - direct * 0.7 };
  const listingTextOpacity = grow(frame, 88, 100);
  return (
    <Drawing.Canvas viewBox={CHAIN_VIEW} style={FULL_SIZE}>
      <MiniChain
        {...CHAIN_SCENE.chain}
        first={first}
        second={second}
        third={third}
        firstPairs={firstPairs}
        secondPairs={secondPairs}
        titles={[labels.aTitle, labels.bTitle, labels.cTitle]}
        {...chain}
      />
      {directArrows}
      <Drawing.Text {...CHAIN_SCENE.compositeText} opacity={direct}>
        {labels.gfTag}
      </Drawing.Text>
      {assignmentLines}
      <Drawing.Text {...CHAIN_SCENE.listingText} opacity={listingTextOpacity}>
        {labels.listing}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
