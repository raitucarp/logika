"use client";

import { useId } from "react";
import { constant, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { childOf, type SchroederBernsteinNode, type SchroederBernsteinSide } from "./schroeder-bernstein-chains";
import { keyOf, nameOf, slotOf, type Element } from "./schroeder-bernstein-math";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { PICTURE_ROLE } from "./lab-looks";
import { schroederBernstein } from "./SchroderLabs.styles";
import { Y, BOAT_RADIUS, SCHROEDER_BERNSTEIN_CHAINS_MAP, ChainBoat } from "./SchroederBernsteinChainsMap-parts";
import type { SchroederBernsteinChainsMapProps, Side } from "./schroeder-bernstein-chains-map-types";

const SLOT = 58;

const PAD = 14;

const LINK_TONE = { ternate: "var(--accent-primary)", tidore: "var(--accent-secondary)" };

const slotX = (index: number) => PAD + index * SLOT + SLOT / 2;

export const nodeKey = ({ side, element }: SchroederBernsteinNode) => `${side}:${keyOf(element)}`;

/** Both harbours, each boat coloured by the kind of its chain; f arrows run down, g arrows run up; the picked chain is drawn bold. */
export function SchroederBernsteinChainsMap({
  pair,
  link,
  boats,
  kinds,
  lit,
  picked,
  captions,
  moreMark,
  onPick,
}: SchroederBernsteinChainsMapProps) {
  const arrowId = useId();
  const slotCount = Math.max(boats.ternate.length, boats.tidore.length);
  const width = PAD * 2 + (slotCount + 1) * SLOT;
  const height = Y.tidore + BOAT_RADIUS + 12;
  const fleetOf = (side: SchroederBernsteinSide) => (side === "ternate" ? pair.tidore : pair.ternate);

  const linksFrom = (side: SchroederBernsteinSide) => {
    const renderChildArrow = (element: Element, index: number) => {
      const child = childOf(link, { side, element });
      const slot = slotOf(fleetOf(side), pair.window, child.element);
      const isOn = includes(lit, nodeKey({ side, element })) && includes(lit, nodeKey(child));
      const deltaX = side === "ternate" ? -6 : 6;
      const y1 = side === "ternate" ? Y.ternate + BOAT_RADIUS : Y.tidore - BOAT_RADIUS;
      const y2 = side === "ternate" ? Y.tidore - BOAT_RADIUS - 3 : Y.ternate + BOAT_RADIUS + 3;
      const x2 = slot >= 0 ? slotX(slot) + deltaX : slotX(slotCount);
      const linkWidth = isOn ? 3 : 1.3;
      const linkOpacity = match({ isOn, hasLit: lit.length > 0 })
        .with({ isOn: true }, constant(1))
        .with({ hasLit: true }, constant(0.25))
        .otherwise(constant(0.6));
      const linkDash = slot >= 0 ? "" : "4 3";
      const tripKey = `${side}${index}`;
      const tripMarkerEnd = `url(#${arrowId}-${side})`;
      return (
        <line
          key={tripKey}
          x1={slotX(index) + deltaX}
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
    };
    return map(boats[side], renderChildArrow);
  };

  const fleetRow = (side: SchroederBernsteinSide) => {
    const renderBoat = (element: Element, index: number) => {
      const boatKey = `${side}n${index}`;
      const pickBoat = () => onPick(side, index);
      const state = {
        isOn: includes(lit, nodeKey({ side, element })),
        isPicked: picked?.side === side && picked.index === index,
      };
      return (
        <ChainBoat
          key={boatKey}
          name={nameOf(element)}
          x={slotX(index)}
          y={Y[side]}
          kind={kinds[side][index]}
          {...state}
          onPick={pickBoat}
        />
      );
    };
    return map(boats[side], renderBoat);
  };
  const renderArrowHead = (side: Side) => {
    const headId = `${arrowId}-${side}`;
    return <ArrowheadMarker key={side} id={headId} color={LINK_TONE[side]} shape={ARROWHEADS.smallFlush} />;
  };

  const arrowHeads = map(["ternate", "tidore"] as const, renderArrowHead);
  const ternateLinks = linksFrom("ternate");
  const tidoreLinks = linksFrom("tidore");
  const ternateBoats = fleetRow("ternate");
  const tidoreBoats = fleetRow("tidore");
  const ternateDots =
    pair.ternate.kind !== "finite" ? (
      <text x={slotX(slotCount)} {...SCHROEDER_BERNSTEIN_CHAINS_MAP.moreTernate}>
        {moreMark}
      </text>
    ) : null;
  const tidoreDots =
    pair.tidore.kind !== "finite" ? (
      <text x={slotX(slotCount)} {...SCHROEDER_BERNSTEIN_CHAINS_MAP.moreTidore}>
        {moreMark}
      </text>
    ) : null;
  const drawingViewBox = `0 0 ${width} ${height}`;
  return (
    <div className={schroederBernstein.strait()}>
      <div {...SCHROEDER_BERNSTEIN_CHAINS_MAP.ternateStripHead}>{captions.ternate}</div>
      <svg width={width} height={height} viewBox={drawingViewBox} role={PICTURE_ROLE}>
        <defs>{arrowHeads}</defs>
        {ternateLinks}
        {tidoreLinks}
        {ternateBoats}
        {tidoreBoats}
        {ternateDots}
        {tidoreDots}
      </svg>
      <div {...SCHROEDER_BERNSTEIN_CHAINS_MAP.tidoreStripHead}>{captions.tidore}</div>
    </div>
  );
}
