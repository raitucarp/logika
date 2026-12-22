"use client";

import { map, range, round, join } from "lodash-es";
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
import type { StarProps } from "./schroeder-bernstein-scene-star-types";
import * as Drawing from "@/components/ui/Drawing";

const CROSS = 30;
const STAR = { x: 70, y: 172 };

const STAR_SHAPES = {
  halo: { cx: STAR.x, cy: STAR.y, fill: HUE.gold, opacity: 0.18 },
  starShape: { fill: HUE.gold, stroke: "#FFF3C4", strokeWidth: "1.5" },
} as const;

/** An eight-pointed star of the navigator, `r` its outer radius. */
function Star({ radius, opacity }: StarProps) {
  const createPoint = (index: number) => {
    const angle = (index * Math.PI) / 8 - Math.PI / 2;
    const pointRadius = index % 2 === 0 ? radius : radius * 0.42;
    return `${round(STAR.x + pointRadius * Math.cos(angle), 2)},${round(STAR.y + pointRadius * Math.sin(angle), 2)}`;
  };
  const points = map(range(16), createPoint);
  const starGroupOpacity = round(opacity, 2);
  const haloRadius = round(radius * 1.5, 2);
  const starShapePoints = join(points, " ");
  return (
    <g opacity={starGroupOpacity}>
      <circle {...STAR_SHAPES.halo} r={haloRadius} />
      <polygon points={starShapePoints} {...STAR_SHAPES.starShape} />
    </g>
  );
}

const STAR_SCENE = {
  ternateTag: { y: ROW.ternate + 34, color: HUE.ternate },
  tidoreTag: { y: ROW.tidore - 24, color: HUE.ternate },
  yusufText: { x: STAR.x, y: STAR.y + 46, textAnchor: "middle", fill: HUE.gold, fontSize: "15", fontWeight: "bold" },
  theoremText: { x: slotX(3), y: 166, textAnchor: "middle", fill: HUE.gold, fontSize: "22", fontWeight: "bold" },
  trustText: { x: slotX(3), y: 196, textAnchor: "middle", fill: HUE.ink, fontSize: "16" },
} as const;

/**
 * Babak 3: both fleets cross at once and pass each other mid-strait; empty berths remain on both sides, yet Om
 * Yusuf's star rises: ℤ⁺ ⪯ ℤ and ℤ ⪯ ℤ⁺, so ℤ⁺ ≈ ℤ by Schröder–Bernstein, a theorem trusted before it is proven.
 */
export function StarScene({ frame, labels }: ActionProps) {
  const crossingProgress = (index: number) => (frame - 4 - index * 2) / CROSS;
  const marks = grow(frame, 44, 54);
  const rise = grow(frame, 50, 66);
  const renderBerth = (berth: number, index: number) => {
    const at = sailAt(
      { x: ternateX(berth), y: ROW.ternate },
      { x: tidoreX(hamid(berth)), y: ROW.tidore },
      crossingProgress(index),
      26
    );
    const boatOpacity = hamid(berth) > 3 ? 1 - grow(crossingProgress(index), 0.7, 1) : 1;
    const ternateBoatKey = `t${berth}`;
    return (
      <BoatSvg
        key={ternateBoatKey}
        x={at.x}
        y={at.y}
        label={writeNumber(berth)}
        color={HUE.ternate}
        opacity={boatOpacity}
      />
    );
  };
  const ternateFleet = map(TERNATE, renderBerth);
  const renderBoatSvg = (z: number, index: number) => {
    const at = sailAt(
      { x: tidoreX(z), y: ROW.tidore },
      { x: ternateX(ade(z)), y: ROW.ternate },
      crossingProgress(index),
      -26
    );
    const boatOpacity = ade(z) > 7 ? 1 - grow(crossingProgress(index), 0.7, 1) : 1;
    const tidoreBoatKey = `d${z}`;
    return (
      <BoatSvg key={tidoreBoatKey} x={at.x} y={at.y} label={writeNumber(z)} color={HUE.tidore} opacity={boatOpacity} />
    );
  };
  const tidoreFleet = map(TIDORE, renderBoatSvg);
  const renderTernateTag = (berth: number) => {
    const ternateTagKey = `et${berth}`;
    return (
      <TagSvg
        key={ternateTagKey}
        x={ternateX(berth)}
        {...STAR_SCENE.ternateTag}
        text={labels.emptyTag}
        opacity={marks}
      />
    );
  };
  const ternateTags = map(EMPTY_TERNATE, renderTernateTag);
  const renderTidoreTag = (z: number) => {
    const tidoreTagKey = `ed${z}`;
    return (
      <TagSvg key={tidoreTagKey} x={tidoreX(z)} {...STAR_SCENE.tidoreTag} text={labels.emptyTag} opacity={marks} />
    );
  };
  const tidoreTags = map(EMPTY_TIDORE, renderTidoreTag);
  const starRadius = 14 + rise * 10;
  const theoremTextOpacity = grow(frame, 64, 76);
  const trustTextOpacity = grow(frame, 80, 92);
  return (
    <Drawing.Canvas viewBox={SCHROEDER_BERNSTEIN_VIEW} style={FULL_SIZE}>
      <Harbours labels={labels} emptyTernate={EMPTY_TERNATE} emptyTidore={EMPTY_TIDORE} fade={marks} />
      {ternateFleet}
      {tidoreFleet}
      {ternateTags}
      {tidoreTags}
      <Star radius={starRadius} opacity={rise} />
      <Drawing.Text {...STAR_SCENE.yusufText} opacity={rise}>
        {labels.yusuf}
      </Drawing.Text>
      <Drawing.Text {...STAR_SCENE.theoremText} opacity={theoremTextOpacity}>
        {labels.theoremLine}
      </Drawing.Text>
      <Drawing.Text {...STAR_SCENE.trustText} opacity={trustTextOpacity}>
        {labels.trustLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
