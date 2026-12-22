"use client";

import React from "react";
import { filter, find, includes, map, take } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./chain-scene-kit";
import { MiniChain, list } from "./chain-scene-kit-parts";
import { CHAIN_VIEW, HUE, pairsOf } from "./chain-scene-mini-chain";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const SPAN = 120;
const GAP = 46;
const Y = 96;

/** The chain spelled in the stage labels under a prefix: `a2`, `b2`, `c2`, `f2Values`, `g2Values`. */
function chainOf(labels: StageLabels, suffix: string, fallback: [string, string, string, string, string]) {
  const first = list(labels[`a${suffix}`], fallback[0]);
  const second = list(labels[`b${suffix}`], fallback[1]);
  const third = list(labels[`c${suffix}`], fallback[2]);
  const firstPairs = pairsOf(first, list(labels[`f${suffix}Values`], fallback[3]));
  const secondPairs = pairsOf(second, list(labels[`g${suffix}Values`], fallback[4]));
  const zOf = (x: string) => find(secondPairs, { x: find(firstPairs, { x })?.y ?? "" })?.y ?? "";
  return { maps: { first, second, third, firstPairs, secondPairs }, zOf };
}

const CARRY_SCENE = {
  injectiveText: { x: 190, y: 26, textAnchor: "middle", fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
  injectiveChain: { uniqueIdentifier: "chn-inj", x: 70, y: Y, span: SPAN, gap: GAP },
  injectiveVerdict: { x: 190, y: 286, color: HUE.firstFunction },
  surjectiveText: { x: 640, y: 26, textAnchor: "middle", fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
  surjectiveChain: { uniqueIdentifier: "chn-sur", x: 520, y: Y, span: SPAN, gap: GAP },
  surjectiveVerdict: { x: 640, y: 286, color: HUE.gold },
  noteText: { x: 440, y: 324, textAnchor: "middle", fill: HUE.muted, fontSize: "15" },
} as const;

/** Two injections in a row: no two walks meet, neither on the way nor at the end. */
function InjectionsPanel({ frame, labels }: ActionProps) {
  const { maps, zOf } = chainOf(labels, "2", ["m,t", "p,q,r", "u,v,w", "p,q", "u,v,w"]);
  const litFirst = take(maps.first, Math.max(0, Math.floor((frame - 18) / 18) + 1));
  const litThird = map(litFirst, zOf);
  const titles = [labels.aTitle2, labels.bTitle2, labels.cTitle2] as const;
  const growth = { firstProgress: grow(frame, 2, 14), secondProgress: grow(frame, 8, 20) };
  const verdictProgress = grow(frame, 60, 70);
  return (
    <>
      <text {...CARRY_SCENE.injectiveText}>{labels.injTitle}</text>
      <MiniChain
        {...CARRY_SCENE.injectiveChain}
        {...maps}
        {...growth}
        titles={titles}
        litFirst={litFirst}
        litThird={litThird}
      />
      <Stamp {...CARRY_SCENE.injectiveVerdict} text={labels.injStamp} progress={verdictProgress} />
    </>
  );
}

/** Two surjections in a row: every pot at the end is reached by some walk. */
function SurjectionsPanel({ frame, labels }: ActionProps) {
  const { maps, zOf } = chainOf(labels, "", ["a,b,c,d", "p,q,r", "u,v", "p,p,q,r", "u,v,v"]);
  const litThird = take(maps.third, Math.max(0, Math.floor((frame - 40) / 18) + 1));
  const isInLitThird = (x: string) => includes(litThird, zOf(x));
  const litFirst = filter(maps.first, isInLitThird);
  const titles = [labels.aTitle, labels.bTitle, labels.cTitle] as const;
  const growth = { firstProgress: grow(frame, 24, 36), secondProgress: grow(frame, 30, 42) };
  const verdictProgress = grow(frame, 82, 92);
  return (
    <>
      <text {...CARRY_SCENE.surjectiveText}>{labels.surTitle}</text>
      <MiniChain
        {...CARRY_SCENE.surjectiveChain}
        {...maps}
        {...growth}
        titles={titles}
        litFirst={litFirst}
        litThird={litThird}
      />
      <Stamp {...CARRY_SCENE.surjectiveVerdict} text={labels.surStamp} progress={verdictProgress} />
    </>
  );
}

/** Babak 3: two injections compose to an injection (no two walks meet); two surjections to a surjection (no pot stays empty). */
export function CarryScene({ frame, labels }: ActionProps) {
  const noteTextOpacity = grow(frame, 94, 104);
  return (
    <Drawing.Canvas viewBox={CHAIN_VIEW} style={FULL_SIZE}>
      <InjectionsPanel frame={frame} labels={labels} />
      <SurjectionsPanel frame={frame} labels={labels} />
      <Drawing.Text {...CARRY_SCENE.noteText} opacity={noteTextOpacity}>
        {labels.carryNote}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
