"use client";

import React, { useId } from "react";
import { filter, map } from "lodash-es";
import type {
  SchroederBernsteinCrossingView,
  SchroederBernsteinTrip,
  SchroederBernsteinBerth,
} from "./schroeder-bernstein-plan";
import { PICTURE_ROLE } from "./lab-looks";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { schroederBernstein } from "./SchroderLabs.styles";
import {
  SLOT,
  PAD,
  BERTH_Y,
  BOX_HEIGHT,
  slotX,
  SCHROEDER_BERNSTEIN_CROSSING_STRIP,
  BeyondBerth,
  BerthMark,
  BoatMark,
} from "./SchroederBernsteinCrossingStrip-parts";

interface SchroederBernsteinCrossingStripProps {
  readonly view: SchroederBernsteinCrossingView;
  /** Whose boats cross: their colour, and the far harbour's colour. */
  readonly side: "ternate" | "tidore";
  readonly caption: React.ReactNode;
  readonly isEndless: boolean;
  readonly moreMark: string;
  readonly emptyMark: string;
  readonly beyondMark: string;
  /** Small fleets: clicking boat i moves it to the next berth. */
  readonly onBoat?: (index: number) => void;
}

const TONE = { ternate: "var(--accent-primary)", tidore: "var(--accent-secondary)" };

const isSlotBelowZero = ({ slot }: SchroederBernsteinTrip) => slot < 0;

/** One crossing drawn as two harbour rows: the boats on top, the far harbour's berths below, an arrow from each boat to its berth. */
export function SchroederBernsteinCrossingStrip({
  view,
  side,
  caption,
  isEndless,
  moreMark,
  emptyMark,
  beyondMark,
  onBoat,
}: SchroederBernsteinCrossingStripProps) {
  const arrowId = useId();
  const own = TONE[side];
  const far = TONE[side === "ternate" ? "tidore" : "ternate"];
  const slotCount = Math.max(view.trips.length, view.berths.length);
  const beyond = filter(view.trips, isSlotBelowZero);
  const beyondX = (index: number) => slotX(slotCount + (isEndless ? 1 : 0) + index);
  const width = PAD * 2 + (slotCount + (isEndless ? 1 : 0) + beyond.length) * SLOT;
  const height = BERTH_Y + BOX_HEIGHT + 22;
  const renderTripLine = (trip: SchroederBernsteinTrip, index: number) => {
    const toX = trip.slot >= 0 ? slotX(trip.slot) : beyondX(beyond.indexOf(trip));
    const tripDash = trip.slot >= 0 ? "" : "4 3";
    const tripKey = `a${index}`;
    const tripMarkerEnd = `url(#${arrowId})`;
    return (
      <line
        key={tripKey}
        x1={slotX(index)}
        {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.trip}
        x2={toX}
        stroke={own}
        strokeDasharray={tripDash}
        markerEnd={tripMarkerEnd}
      />
    );
  };

  const tripLines = map(view.trips, renderTripLine);
  const renderBoatMark = ({ boat }: SchroederBernsteinTrip, index: number) => {
    const boatKey = `b${index}`;
    return <BoatMark key={boatKey} onBoat={onBoat} boatIndex={index} own={own} boat={boat} />;
  };
  const boatMarks = map(view.trips, renderBoatMark);
  const renderBerthMark = ({ state, berth }: SchroederBernsteinBerth, index: number) => {
    const berthKey = `c${index}`;
    return <BerthMark key={berthKey} state={state} far={far} berthIndex={index} emptyMark={emptyMark} berth={berth} />;
  };
  const berthMarks = map(view.berths, renderBerthMark);
  const berthDots = isEndless ? (
    <text x={slotX(slotCount)} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.moreBerths}>
      {moreMark}
    </text>
  ) : null;
  const boatDots = isEndless ? (
    <text x={slotX(slotCount)} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.moreBoats}>
      {moreMark}
    </text>
  ) : null;
  const renderBeyondBerth = ({ target }: SchroederBernsteinTrip, index: number) => {
    const beyondKey = `d${index}`;
    return (
      <BeyondBerth
        key={beyondKey}
        beyondIndex={index}
        beyondX={beyondX}
        beyondMark={beyondMark}
        far={far}
        target={target}
      />
    );
  };
  const beyondBerths = map(beyond, renderBeyondBerth);
  const drawingViewBox = `0 0 ${width} ${height}`;
  return (
    <div className={schroederBernstein.strait()}>
      <div className={schroederBernstein.stripHead({ side })}>{caption}</div>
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
