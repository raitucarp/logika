"use client";

import React, { useId } from "react";
import { filter, map } from "lodash-es";
import type { SbnCrossingView } from "./sbn-plan";
import { PICTURE_ROLE } from "./lab-looks";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { sbn } from "./SchroderLabs.styles";
import { SLOT, PAD, BERTH_Y, H, slotX, SBN_CROSSING_STRIP, BeyondBerth, BerthMark, BoatMark } from "./SbnCrossingStrip-parts";

interface SbnCrossingStripProps {
  readonly view: SbnCrossingView;
  /** Whose boats cross: their colour, and the far harbour's colour. */
  readonly side: "ternate" | "tidore";
  readonly caption: React.ReactNode;
  readonly isEndless: boolean;
  readonly moreMark: string;
  readonly emptyMark: string;
  readonly beyondMark: string;
  /** Small fleets: clicking boat i moves it to the next berth. */
  readonly onBoat?: (i: number) => void;
}

const TONE = { ternate: "var(--accent-primary)", tidore: "var(--accent-secondary)" };

/** One crossing drawn as two harbour rows: the boats on top, the far harbour's berths below, an arrow from each boat to its berth. */
export function SbnCrossingStrip({ view, side, caption, isEndless, moreMark, emptyMark, beyondMark, onBoat }: SbnCrossingStripProps) {
  const arrowId = useId();
  const own = TONE[side];
  const far = TONE[side === "ternate" ? "tidore" : "ternate"];
  const n = Math.max(view.trips.length, view.berths.length);
  const beyond = filter(view.trips, ({ slot }) => slot < 0);
  const beyondX = (j: number) => slotX(n + (isEndless ? 1 : 0) + j);
  const width = PAD * 2 + (n + (isEndless ? 1 : 0) + beyond.length) * SLOT;
  const height = BERTH_Y + H + 22;

  const tripLines = map(view.trips, (t, i) => {
    const toX = t.slot >= 0 ? slotX(t.slot) : beyondX(beyond.indexOf(t));
    const tripDash = t.slot >= 0 ? "" : "4 3";
    const tripKey = `a${i}`;
    const tripMarkerEnd = `url(#${arrowId})`;
    return (
      <line
        key={tripKey}
        x1={slotX(i)}
        {...SBN_CROSSING_STRIP.trip}
        x2={toX}
        stroke={own}
        strokeDasharray={tripDash}
        markerEnd={tripMarkerEnd}
      />
    );
  });
  const boatMarks = map(view.trips, ({ boat }, i) => {
    const boatKey = `b${i}`;
    return <BoatMark key={boatKey} onBoat={onBoat} i={i} own={own} boat={boat} />;
  });
  const berthMarks = map(view.berths, ({ state, berth }, i) => {
    const berthKey = `c${i}`;
    return <BerthMark key={berthKey} state={state} far={far} i={i} emptyMark={emptyMark} berth={berth} />;
  });
  const berthDots = isEndless ? (
    <text x={slotX(n)} {...SBN_CROSSING_STRIP.moreBerths}>
      {moreMark}
    </text>
  ) : null;
  const boatDots = isEndless ? (
    <text x={slotX(n)} {...SBN_CROSSING_STRIP.moreBoats}>
      {moreMark}
    </text>
  ) : null;
  const beyondBerths = map(beyond, ({ target }, j) => {
    const beyondKey = `d${j}`;
    return <BeyondBerth key={beyondKey} j={j} beyondX={beyondX} beyondMark={beyondMark} far={far} target={target} />;
  });
  const drawingViewBox = `0 0 ${width} ${height}`;
  return (
    <div className={sbn.strait()}>
      <div className={sbn.stripHead({ side })}>{caption}</div>
      <svg width={width} height={height} viewBox={drawingViewBox} role={PICTURE_ROLE}>
        <defs>
          <ArrowheadMarker id={arrowId} color={own} shape={ARROWHEADS.flush} />
        </defs>
        {tripLines}
        {boatMarks}
        {berthMarks}
        {berthDots}
        {boatDots}
        {beyondBerths}
      </svg>
    </div>
  );
}
