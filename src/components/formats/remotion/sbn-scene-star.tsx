"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { BoatSvg, Harbours, TagSvg } from "./sbn-scene-kit";
import {
  EMPTY_TERNATE,
  EMPTY_TIDORE,
  HUE,
  ROW,
  SBN_VIEW,
  TERNATE,
  TIDORE,
  ade,
  hamid,
  sailAt,
  slotX,
  ternateX,
  tidoreX,
  writeNum,
} from "./sbn-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CROSS = 30;
const STAR = { x: 70, y: 172 };

const STAR_SHAPES = {
  halo: { cx: STAR.x, cy: STAR.y, fill: HUE.gold, opacity: 0.18 },
  starShape: { fill: HUE.gold, stroke: "#FFF3C4", strokeWidth: "1.5" },
} as const;

/** An eight-pointed star of the navigator, `r` its outer radius. */
function Star({ r, opacity }: { readonly r: number; readonly opacity: number }) {
  const points = map(range(16), (i) => {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const d = i % 2 === 0 ? r : r * 0.42;
    return `${round(STAR.x + d * Math.cos(a), 2)},${round(STAR.y + d * Math.sin(a), 2)}`;
  });
  const starGroupOpacity = round(opacity, 2);
  const haloRadius = round(r * 1.5, 2);
  const starShapePoints = points.join(" ");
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
export function StarScene({ frame, t }: ActProps) {
  const k = (i: number) => (frame - 4 - i * 2) / CROSS;
  const marks = grow(frame, 44, 54);
  const rise = grow(frame, 50, 66);
  const ternateFleet = map(TERNATE, (n, i) => {
    const at = sailAt({ x: ternateX(n), y: ROW.ternate }, { x: tidoreX(hamid(n)), y: ROW.tidore }, k(i), 26);
    const boatOpacity = hamid(n) > 3 ? 1 - grow(k(i), 0.7, 1) : 1;
    const ternateBoatKey = `t${n}`;
    return <BoatSvg key={ternateBoatKey} x={at.x} y={at.y} n={writeNum(n)} color={HUE.ternate} opacity={boatOpacity} />;
  });
  const tidoreFleet = map(TIDORE, (z, i) => {
    const at = sailAt({ x: tidoreX(z), y: ROW.tidore }, { x: ternateX(ade(z)), y: ROW.ternate }, k(i), -26);
    const boatOpacity = ade(z) > 7 ? 1 - grow(k(i), 0.7, 1) : 1;
    const tidoreBoatKey = `d${z}`;
    return <BoatSvg key={tidoreBoatKey} x={at.x} y={at.y} n={writeNum(z)} color={HUE.tidore} opacity={boatOpacity} />;
  });
  const ternateTags = map(EMPTY_TERNATE, (n) => {
    const ternateTagKey = `et${n}`;
    return <TagSvg key={ternateTagKey} x={ternateX(n)} {...STAR_SCENE.ternateTag} text={t.emptyTag} opacity={marks} />;
  });
  const tidoreTags = map(EMPTY_TIDORE, (z) => {
    const tidoreTagKey = `ed${z}`;
    return <TagSvg key={tidoreTagKey} x={tidoreX(z)} {...STAR_SCENE.tidoreTag} text={t.emptyTag} opacity={marks} />;
  });
  const starRadius = 14 + rise * 10;
  const theoremTextOpacity = grow(frame, 64, 76);
  const trustTextOpacity = grow(frame, 80, 92);
  return (
    <svg viewBox={SBN_VIEW} style={FULL_SIZE}>
      <Harbours t={t} emptyTernate={EMPTY_TERNATE} emptyTidore={EMPTY_TIDORE} fade={marks} />
      {ternateFleet}
      {tidoreFleet}
      {ternateTags}
      {tidoreTags}
      <Star r={starRadius} opacity={rise} />
      <text {...STAR_SCENE.yusufText} opacity={rise}>
        {t.yusuf}
      </text>
      <text {...STAR_SCENE.theoremText} opacity={theoremTextOpacity}>
        {t.theoremLine}
      </text>
      <text {...STAR_SCENE.trustText} opacity={trustTextOpacity}>
        {t.trustLine}
      </text>
    </svg>
  );
}
