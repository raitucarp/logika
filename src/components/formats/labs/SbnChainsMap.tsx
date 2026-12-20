"use client";

import React, { useId } from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { SbnPairPreset } from "@/data/schema/schroder-lab";
import { childOf, type SbnChainKind, type SbnLink, type SbnNode, type SbnSide } from "./sbn-chains";
import { keyOf, nameOf, slotOf, type Elem } from "./sbn-math";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { PICTURE_ROLE } from "./lab-looks";
import { sbn } from "./SchroderLabs.styles";
import { Y, R, SBN_CHAINS_MAP, ChainBoat } from "./SbnChainsMap-parts";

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

  const linksFrom = (side: SbnSide) =>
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
      const tripKey = `${side}${i}`;
      const tripMarkerEnd = `url(#${arrowId}-${side})`;
      return (
        <line
          key={tripKey}
          x1={slotX(i) + dx}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={LINK_TONE[side]}
          strokeWidth={linkWidth}
          opacity={linkOpacity}
          strokeDasharray={linkDash}
          markerEnd={tripMarkerEnd}
        />
      );
    });

  const fleetRow = (side: SbnSide) =>
    map(boats[side], (e, i) => {
      const boatKey = `${side}n${i}`;
      const pickBoat = () => onPick(side, i);
      const state = { isOn: includes(lit, nodeKey({ side, e })), isPicked: picked?.side === side && picked.i === i };
      return <ChainBoat key={boatKey} name={nameOf(e)} x={slotX(i)} y={Y[side]} kind={kinds[side][i]} {...state} onPick={pickBoat} />;
    });

  const arrowHeads = map(["ternate", "tidore"] as const, (side) => {
    const headId = `${arrowId}-${side}`;
    return <ArrowheadMarker key={side} id={headId} color={LINK_TONE[side]} shape={ARROWHEADS.smallFlush} />;
  });
  const ternateLinks = linksFrom("ternate");
  const tidoreLinks = linksFrom("tidore");
  const ternateBoats = fleetRow("ternate");
  const tidoreBoats = fleetRow("tidore");
  const ternateDots =
    pair.ternate.kind !== "finite" ? (
      <text x={slotX(n)} {...SBN_CHAINS_MAP.moreTernate}>
        {moreMark}
      </text>
    ) : null;
  const tidoreDots =
    pair.tidore.kind !== "finite" ? (
      <text x={slotX(n)} {...SBN_CHAINS_MAP.moreTidore}>
        {moreMark}
      </text>
    ) : null;
  const drawingViewBox = `0 0 ${width} ${height}`;
  return (
    <div className={sbn.strait()}>
      <div {...SBN_CHAINS_MAP.ternateStripHead}>{captions.ternate}</div>
      <svg width={width} height={height} viewBox={drawingViewBox} role={PICTURE_ROLE}>
        <defs>{arrowHeads}</defs>
        {ternateLinks}
        {tidoreLinks}
        {ternateBoats}
        {tidoreBoats}
        {ternateDots}
        {tidoreDots}
      </svg>
      <div {...SBN_CHAINS_MAP.tidoreStripHead}>{captions.tidore}</div>
    </div>
  );
}
