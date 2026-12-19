"use client";

import React, { useId } from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { SbnPairPreset } from "@/data/schema/schroder-lab";
import { childOf, type SbnChainKind, type SbnLink, type SbnNode, type SbnSide } from "./sbn-chains";
import { keyOf, nameOf, slotOf, type Elem } from "./sbn-math";
import { sbn } from "./SchroderLabs.styles";

interface SbnChainsMapProps {
  readonly pair: SbnPairPreset;
  readonly link: SbnLink;
  readonly boats: { ternate: Elem[]; tidore: Elem[] };
  readonly kinds: { ternate: SbnChainKind[]; tidore: SbnChainKind[] };
  /** Keys ("side:boat") of the boats on the picked chain. */
  readonly lit: string[];
  readonly picked: { side: SbnSide; i: number } | null;
  readonly captions: { ternate: React.ReactNode; tidore: React.ReactNode };
  readonly moreMark: string;
  readonly onPick: (side: SbnSide, i: number) => void;
}

const SLOT = 58;
const PAD = 14;
const Y = { ternate: 34, tidore: 160 };
const R = 17;
const KIND_TONE: Record<SbnChainKind, string> = {
  startTernate: "var(--accent-primary)",
  startTidore: "var(--accent-secondary)",
  cycle: "var(--accent-gold)",
  endless: "var(--ink-muted)",
};
const LINK_TONE = { ternate: "var(--accent-primary)", tidore: "var(--accent-secondary)" };

const slotX = (i: number) => PAD + i * SLOT + SLOT / 2;
export const nodeKey = ({ side, e }: SbnNode) => `${side}:${keyOf(e)}`;

/** Both harbours, each boat coloured by the kind of its chain; f arrows run down, g arrows run up; the picked chain is drawn bold. */
export function SbnChainsMap({ pair, link, boats, kinds, lit, picked, captions, moreMark, onPick }: SbnChainsMapProps) {
  const arrowId = useId();
  const n = Math.max(boats.ternate.length, boats.tidore.length);
  const width = PAD * 2 + (n + 1) * SLOT;
  const height = Y.tidore + R + 12;
  const fleetOf = (side: SbnSide) => (side === "ternate" ? pair.tidore : pair.ternate);

  const arrows = (side: SbnSide) =>
    map(boats[side], (e, i) => {
      const child = childOf(link, { side, e });
      const slot = slotOf(fleetOf(side), pair.window, child.e);
      const isOn = includes(lit, nodeKey({ side, e })) && includes(lit, nodeKey(child));
      const dx = side === "ternate" ? -6 : 6;
      const y1 = side === "ternate" ? Y.ternate + R : Y.tidore - R;
      const y2 = side === "ternate" ? Y.tidore - R - 3 : Y.ternate + R + 3;
      const x2 = slot >= 0 ? slotX(slot) + dx : slotX(n);
      const linkWidth = isOn ? 3 : 1.3;
      const linkOpacity = match({ isOn, hasLit: lit.length > 0 })
        .with({ isOn: true }, () => 1)
        .with({ hasLit: true }, () => 0.25)
        .otherwise(() => 0.6);
      const linkDash = slot >= 0 ? "" : "4 3";
      return (
        <line key={`${side}${i}`} x1={slotX(i) + dx} y1={y1} x2={x2} y2={y2} stroke={LINK_TONE[side]} strokeWidth={linkWidth} opacity={linkOpacity} strokeDasharray={linkDash} markerEnd={`url(#${arrowId}-${side})`} />
      );
    });

  const row = (side: SbnSide) =>
    map(boats[side], (e, i) => {
      const kind = kinds[side][i];
      const isOn = includes(lit, nodeKey({ side, e }));
      const isPicked = picked?.side === side && picked.i === i;
      const pickBoat = () => onPick(side, i);
      const boatFill = `color-mix(in srgb, ${KIND_TONE[kind]} ${isOn ? 55 : 25}%, var(--bg-surface))`;
      const boatStroke = isPicked ? "var(--ink-primary)" : KIND_TONE[kind];
      const boatStrokeWidth = isPicked ? 3 : 2;
      const boatDash = kind === "endless" ? "4 3" : "";
      return (
        <g key={`${side}n${i}`} className={sbn.boatHit()} onClick={pickBoat}>
          <rect x={slotX(i) - R - 4} y={Y[side] - R} width={2 * R + 8} height={2 * R} rx={R} fill={boatFill} stroke={boatStroke} strokeWidth={boatStrokeWidth} strokeDasharray={boatDash} />
          <text x={slotX(i)} y={Y[side] + 5} textAnchor="middle" fontSize={13} fontWeight="bold" fill="var(--ink-primary)">{nameOf(e)}</text>
        </g>
      );
    });

  const arrowHeads = map(["ternate", "tidore"] as const, (side) => (
    <marker key={side} id={`${arrowId}-${side}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={LINK_TONE[side]} />
    </marker>
  ));
  const ternateDots = pair.ternate.kind !== "finite" ? <text x={slotX(n)} y={Y.ternate + 6} textAnchor="middle" fontSize={16} fontWeight="bold" fill="var(--ink-muted)">{moreMark}</text> : null;
  const tidoreDots = pair.tidore.kind !== "finite" ? <text x={slotX(n)} y={Y.tidore + 6} textAnchor="middle" fontSize={16} fontWeight="bold" fill="var(--ink-muted)">{moreMark}</text> : null;
  return (
    <div className={sbn.strait()}>
      <div className={sbn.stripHead({ side: "ternate" })}>{captions.ternate}</div>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img">
        <defs>
          {arrowHeads}
        </defs>
        {arrows("ternate")}
        {arrows("tidore")}
        {row("ternate")}
        {row("tidore")}
        {ternateDots}
        {tidoreDots}
      </svg>
      <div className={sbn.stripHead({ side: "tidore" })}>{captions.tidore}</div>
    </div>
  );
}
