"use client";

import React from "react";
import { floor, join, map, range, round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { BowlSvg, EQUINUMEROSITY_VIEW, GuestSvg, HUE, PlateSvg } from "./equinumerosity-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const GUESTS = 8;
const X0 = 120;
const STEP = 82;
const ROW_Y = 150;
/** Frame Inaq Sinah sets the kobokan of guest i, and the frames Amaq Jamil needs for one count. */
const setAt = (index: number) => 14 + index * 9;
const COUNT_EVERY = 13;

const FREGE_SCENE = {
  cord: { y1: ROW_Y - 4, y2: ROW_Y + 38, stroke: HUE.teal, strokeWidth: "2.5" },
  guest: { y: ROW_Y - 14 },
  plate: { y: ROW_Y + 26 },
  bowl: { y: ROW_Y + 46 },
  titleText: { x: 40, y: 30, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  material: {
    x: 60,
    y: ROW_Y - 8,
    width: GUESTS * STEP + 40,
    height: 76,
    rx: 14,
    fill: HUE.material,
    stroke: HUE.materialEdge,
    strokeWidth: "2",
  },
  serverHead: { cx: 0, cy: -22, r: 8, fill: HUE.skin },
  serverRobe: { d: "M-10 0 L10 0 L7 -14 L-7 -14 Z", fill: "#6B2F5A" },
  serverName: { x: 0, y: 22, textAnchor: "middle", fill: HUE.ink, fontSize: "14", fontWeight: "bold" },
  countText: { x: 840, y: 58, textAnchor: "end", fill: HUE.muted, fontSize: "15" },
  numbersText: { x: 840, y: 84, textAnchor: "end", fill: HUE.ink, fontSize: "19", fontWeight: "bold" },
  pairText: { x: 440, y: 312, textAnchor: "middle", fill: HUE.teal, fontSize: "18", fontWeight: "bold" },
} as const;

interface GuestPlacesProps {
  readonly frame: number;
}

/** Every guest with a plate, and the bowl once it is served. */
function GuestPlaces({ frame }: GuestPlacesProps) {
  const renderGuest = (guestIndex: number) => {
    const x = X0 + guestIndex * STEP;
    const progress = grow(frame, setAt(guestIndex), setAt(guestIndex) + 5);
    const guestGlow = progress > 0 ? 1 - grow(frame, setAt(guestIndex) + 5, setAt(guestIndex) + 20) : 0;
    const cord = { x1: x, x2: x + 26, opacity: round(progress, 2) };
    const guestCord = progress > 0 ? <line {...cord} {...FREGE_SCENE.cord} /> : null;
    const bowlX = x + 26;
    return (
      <g key={guestIndex}>
        <GuestSvg x={x} {...FREGE_SCENE.guest} glow={guestGlow} />
        <PlateSvg x={x} {...FREGE_SCENE.plate} />
        {guestCord}
        <BowlSvg x={bowlX} {...FREGE_SCENE.bowl} progress={progress} />
      </g>
    );
  };
  const guests = map(range(GUESTS), renderGuest);
  return <>{guests}</>;
}

/** The server on the way along the mat. */
function WalkingServer({ frame, labels }: ActionProps) {
  const walked = interpolate(frame, [setAt(0) - 8, setAt(GUESTS - 1)], [X0 - 70, X0 + (GUESTS - 1) * STEP + 26], CLAMP);
  const serverTransform = `translate(${round(walked, 2)} ${ROW_Y + 96})`;
  return (
    <g transform={serverTransform}>
      <circle {...FREGE_SCENE.serverHead} />
      <path {...FREGE_SCENE.serverRobe} />
      <text {...FREGE_SCENE.serverName}>{labels.serverName}</text>
    </g>
  );
}

/**
 * Babak 1: Frege at the begibung. Inaq Sinah walks the row and sets one kobokan right of each plate, never
 * counting; cords appear one by one. Amaq Jamil counts slowly in the corner and is still counting when she is done.
 */
export function FregeScene({ frame, labels }: ActionProps) {
  const counted = Math.min(GUESTS, floor(Math.max(0, frame - 10) / COUNT_EVERY));

  const countedNumbers = counted > 0 ? `${join(range(1, counted + 1), ", ")} …` : "…";

  const pairTextOpacity = grow(frame, 92, 100);
  return (
    <Drawing.Canvas viewBox={EQUINUMEROSITY_VIEW} style={FULL_SIZE}>
      <Drawing.Text {...FREGE_SCENE.titleText}>{labels.fregeTitle}</Drawing.Text>
      <Drawing.Rectangle {...FREGE_SCENE.material} />
      <GuestPlaces frame={frame} />
      <WalkingServer frame={frame} labels={labels} />
      <Drawing.Text {...FREGE_SCENE.countText}>{labels.countLabel}</Drawing.Text>
      <Drawing.Text {...FREGE_SCENE.numbersText}>{countedNumbers}</Drawing.Text>
      <Drawing.Text {...FREGE_SCENE.pairText} opacity={pairTextOpacity}>
        {labels.pairLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
