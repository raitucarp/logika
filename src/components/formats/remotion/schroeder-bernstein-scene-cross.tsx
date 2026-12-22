"use client";

import React from "react";
import { map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { BoatSvg, Harbours, TagSvg } from "./schroeder-bernstein-scene-kit";
import {
  EMPTY_TERNATE,
  EMPTY_TIDORE,
  HUE,
  ROW,
  SCHROEDER_BERNSTEIN_VIEW,
  TERNATE,
  TIDORE,
  ade,
  hamid,
  sailAt,
  slotX,
  ternateX,
  tidoreX,
  writeNumber,
} from "./schroeder-bernstein-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderBoatInput {
  from: { x: number; y: number };
  to: { x: number; y: number };
  isBeyond: boolean;
  berth: number;
}

/** Frames: when the first boat leaves, the gap between boats, how long a crossing takes. */
const START = 14;
const STAGGER = 5;
const CROSS = 34;

const CROSS_SCENE = {
  titleText: { x: 24, y: 30, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  resultText: { x: slotX(3), y: 178, textAnchor: "middle", fill: HUE.gold, fontSize: "22", fontWeight: "bold" },
} as const;

const createTernateCrossing = (berth: number) => ({
  berth,
  from: { x: ternateX(berth), y: ROW.ternate },
  to: { x: tidoreX(hamid(berth)), y: ROW.tidore },
  isBeyond: hamid(berth) > 3,
});
const createTidoreCrossing = (z: number) => ({
  berth: z,
  from: { x: tidoreX(z), y: ROW.tidore },
  to: { x: ternateX(ade(z)), y: ROW.ternate },
  isBeyond: ade(z) > 7,
});

type CrossSceneProps = ActionProps & { direction: "forth" | "back" };

/**
 * Babak 1 (forth) and Babak 2 (back): one fleet crosses the strait to the other's berths. Kapita Hamid's f(n) = n
 * takes Ternate's boats to Tidore's berths 1, 2, 3, … (berths 0 and the southern ones stay empty); Nona Ade's g
 * takes Tidore's boats to Ternate's even and odd berths from 2 on (berth 1 stays empty). Boats bound beyond the
 * rows shown sail on into the "…".
 */
export function CrossScene({ frame, labels, direction }: CrossSceneProps) {
  const isForth = direction === "forth";
  const boats = isForth ? map(TERNATE, createTernateCrossing) : map(TIDORE, createTidoreCrossing);
  const tag = grow(frame, 70, 80);
  const empty = isForth ? EMPTY_TIDORE : EMPTY_TERNATE;
  const emptyX = (berth: number) => (isForth ? tidoreX(berth) : ternateX(berth));

  const sceneTitle = isForth ? labels.forthTitle : labels.backTitle;
  const emptyTernate = isForth ? [] : EMPTY_TERNATE;
  const emptyTidore = isForth ? EMPTY_TIDORE : [];
  const renderBoat = ({ from, to, isBeyond, berth }: RenderBoatInput, index: number) => {
    const progress = (frame - START - index * STAGGER) / CROSS;
    const at = sailAt(from, to, progress, isForth ? 26 : -26);
    const fade = isBeyond ? 1 - grow(progress, 0.7, 1) : 1;
    const boatColor = isForth ? HUE.ternate : HUE.tidore;
    return <BoatSvg key={berth} x={at.x} y={at.y} label={writeNumber(berth)} color={boatColor} opacity={fade} />;
  };
  const fleet = map(boats, renderBoat);
  const renderEmptyTag = (berth: number) => {
    const tagY = isForth ? ROW.tidore - 24 : ROW.ternate + 34;
    return <TagSvg key={berth} x={emptyX(berth)} y={tagY} text={labels.emptyTag} color={HUE.ternate} opacity={tag} />;
  };
  const emptyTags = map(empty, renderEmptyTag);
  const sceneResult = isForth ? labels.forthResult : labels.backResult;
  const titleTextOpacity = grow(frame, 0, 10);
  const resultTextOpacity = grow(frame, 86, 96);
  return (
    <Drawing.Canvas viewBox={SCHROEDER_BERNSTEIN_VIEW} style={FULL_SIZE}>
      <Drawing.Text {...CROSS_SCENE.titleText} opacity={titleTextOpacity}>
        {sceneTitle}
      </Drawing.Text>
      <Harbours labels={labels} emptyTernate={emptyTernate} emptyTidore={emptyTidore} fade={tag} />
      {fleet}
      {emptyTags}
      <Drawing.Text {...CROSS_SCENE.resultText} opacity={resultTextOpacity}>
        {sceneResult}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
