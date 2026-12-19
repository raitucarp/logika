"use client";

import React from "react";
import { difference, includes, map, split } from "lodash-es";
import { grow, type SceneTone } from "./prop-scene-kit";
import { Stamp } from "./tre-scene-kit";
import { INV_VIEW, TwoWayPanel, arrowsOf, listOf, rows } from "./inv-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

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

const PANEL_W = 320;
const PANEL_Y = 40;

/** Targets of the "a>b" pairs of a stage label. */
const targets = (spec: string | undefined) => map(split(spec ?? "", ","), (pair) => split(pair, ">")[1]);

/**
 * Babak 2: on the left an injective table (one spelling no sign reaches): its way back g sends that spelling
 * to a default sign and still brings every sign home, a left inverse. On the right a surjective table
 * (two signs share a spelling): its way back h picks one of them for that spelling, a right inverse.
 */
export function SidesScene({ frame, t }: ActProps) {
  const ring = grow(frame, 24, 32);
  const panels: SidePanel[] = [
    {
      key: "left",
      x: 40,
      signs: listOf(t, "injSigns", "KA,NGKA,PA,MPA"),
      spellings: listOf(t, "injSpellings", "ka,ngka,pa,mpa,fa"),
      forth: t.injForth ?? "KA>ka,NGKA>ngka,PA>pa,MPA>mpa",
      back: t.injBack ?? "ka>KA,ngka>NGKA,pa>PA,mpa>MPA,fa>PA",
      title: t.injTitle,
      stamp: t.injStamp,
      ringTone: "gold",
    },
    {
      key: "right",
      x: 520,
      signs: listOf(t, "surSigns", "KA,NGKA,PA,MPA"),
      spellings: listOf(t, "surSpellings", "ka,pa"),
      forth: t.surForth ?? "KA>ka,NGKA>ka,PA>pa,MPA>pa",
      back: t.surBack ?? "ka>KA,pa>PA",
      title: t.surTitle,
      stamp: t.surStamp,
      ringTone: "coral",
    },
  ];
  const sidePanels = map(panels, (p, i) => {
    const reached = targets(p.forth);
    const leftOut = difference(p.signs, targets(p.back));
    const right = map(rows(p.spellings), (n) => ({ ...n, ring: includes(reached, n.id) ? undefined : p.ringTone, ringP: ring }));
    const left = map(rows(p.signs), (n) => ({ ...n, ring: includes(leftOut, n.id) ? p.ringTone : undefined, ringP: grow(frame, 66, 74) }));
    const stampTone = i === 0 ? "gold" : "teal";
    return (
      <g key={p.key}>
        <TwoWayPanel
          uid={`inv-side-${p.key}`}
          x={p.x}
          y={PANEL_Y}
          width={PANEL_W}
          left={left}
          right={right}
          forth={arrowsOf(p.forth, frame, 2 + i * 6)}
          back={arrowsOf(p.back, frame, 36 + i * 6, 5)}
          title={p.title}
          leftLabel={t.signsLabel}
          rightLabel={t.spellingsLabel}
          gap={40}
        />
        <Stamp x={p.x + 20} y={300} width={PANEL_W - 40} text={p.stamp} tone={stampTone} p={grow(frame, 78 + i * 8, 90 + i * 8)} />
      </g>
    );
  });
  return (
    <svg viewBox={INV_VIEW} style={FULL_SIZE}>
      {sidePanels}
    </svg>
  );
}
