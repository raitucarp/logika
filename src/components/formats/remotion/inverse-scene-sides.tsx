"use client";

import React from "react";
import { difference, includes, map, split } from "lodash-es";
import { grow, type SceneTone } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { TwoWayPanel, arrowsOf, listOf, rows } from "./inverse-scene-kit";
import { INVERSE_VIEW } from "./inverse-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { WayNode } from "./inverse-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

interface SidePanel {
  readonly key: string;
  readonly x: number;
  readonly signs: string[];
  readonly spellings: string[];
  readonly forth: string;
  readonly back: string;
  readonly title?: string;
  readonly stamp?: string;
  readonly ringTone: SceneTone;
}

const PANEL_WIDTH = 320;
const PANEL_Y = 40;

const createTarget = (pair: string) => split(pair, ">")[1];

/** Targets of the "a>b" pairs of a stage label. */
const targets = (specification: string | undefined) => map(split(specification ?? "", ","), createTarget);

const SIDES_SCENE = {
  sidePanel: { y: PANEL_Y, width: PANEL_WIDTH, gap: 40 },
  verdict: { y: 300, width: PANEL_WIDTH - 40 },
} as const;

/**
 * Babak 2: on the left an injective table (one spelling no sign reaches): its way back g sends that spelling
 * to a default sign and still brings every sign home, a left inverse. On the right a surjective table
 * (two signs share a spelling): its way back h picks one of them for that spelling, a right inverse.
 */
export function SidesScene({ frame, labels }: ActionProps) {
  const ring = grow(frame, 24, 32);
  const panels: SidePanel[] = [
    {
      key: "left",
      x: 40,
      signs: listOf(labels, "injSigns", "KA,NGKA,PA,MPA"),
      spellings: listOf(labels, "injSpellings", "ka,ngka,pa,mpa,fa"),
      forth: labels.injForth ?? "KA>ka,NGKA>ngka,PA>pa,MPA>mpa",
      back: labels.injBack ?? "ka>KA,ngka>NGKA,pa>PA,mpa>MPA,fa>PA",
      title: labels.injTitle,
      stamp: labels.injStamp,
      ringTone: "gold",
    },
    {
      key: "right",
      x: 520,
      signs: listOf(labels, "surSigns", "KA,NGKA,PA,MPA"),
      spellings: listOf(labels, "surSpellings", "ka,pa"),
      forth: labels.surForth ?? "KA>ka,NGKA>ka,PA>pa,MPA>pa",
      back: labels.surBack ?? "ka>KA,pa>PA",
      title: labels.surTitle,
      stamp: labels.surStamp,
      ringTone: "coral",
    },
  ];
  const renderSidePanel = (panel: SidePanel, index: number) => {
    const reached = targets(panel.forth);
    const leftOut = difference(panel.signs, targets(panel.back));
    const ringUnreachedSpelling = (node: WayNode) => ({
      ...node,
      ring: includes(reached, node.id) ? undefined : panel.ringTone,
      ringOpacity: ring,
    });
    const right = map(rows(panel.spellings), ringUnreachedSpelling);
    const ringLeftOutSign = (node: WayNode) => ({
      ...node,
      ring: includes(leftOut, node.id) ? panel.ringTone : undefined,
      ringOpacity: grow(frame, 66, 74),
    });
    const left = map(rows(panel.signs), ringLeftOutSign);
    const stampTone = index === 0 ? "gold" : "teal";
    const sidePanel = {
      uniqueIdentifier: `inv-side-${panel.key}`,
      x: panel.x,
      forth: arrowsOf(panel.forth, frame, 2 + index * 6),
      back: arrowsOf(panel.back, frame, 36 + index * 6, 5),
    };
    const verdict = { x: panel.x + 20, progress: grow(frame, 78 + index * 8, 90 + index * 8) };
    return (
      <Drawing.Group key={panel.key}>
        <TwoWayPanel
          {...sidePanel}
          {...SIDES_SCENE.sidePanel}
          left={left}
          right={right}
          title={panel.title}
          leftLabel={labels.signsLabel}
          rightLabel={labels.spellingsLabel}
        />
        <Stamp {...verdict} {...SIDES_SCENE.verdict} text={panel.stamp} tone={stampTone} />
      </Drawing.Group>
    );
  };
  const sidePanels = map(panels, renderSidePanel);
  return (
    <Drawing.Canvas viewBox={INVERSE_VIEW} style={FULL_SIZE}>
      {sidePanels}
    </Drawing.Canvas>
  );
}
