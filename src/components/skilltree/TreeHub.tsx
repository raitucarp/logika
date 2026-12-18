"use client";

import React from "react";
import { useReducedMotion } from "framer-motion";
import { range } from "lodash-es";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { CURRICULUM_NODES } from "@/lib/curriculum/graph";
import { CENTRE, HUB_R } from "./geometry";
import type { CurriculumModel } from "./useCurriculumModel";
import { treeHub as s } from "./TreeHub.styles";

const { tree } = skilltreeCopy;
const BOX = HUB_R * 2 + 60;
const MID = BOX / 2;
/** Every fourth tick is long. */
const LONG_TICK_EVERY = 4;
const LONG_TICK = 14;
const SHORT_TICK = 7;
const HUB_STYLE = { left: CENTRE.x - MID, top: CENTRE.y - MID, width: BOX, height: BOX };
const FRAME_STYLE = { inset: MID - HUB_R + 10 };

const roundTenth = (value: number) => Math.round(value * 10) / 10;
/** A point at this distance from the hub's middle, in this direction (radians), to a tenth of a pixel. */
const pointAt = (angle: number, distance: number) => ({
  x: roundTenth(MID + Math.cos(angle) * distance),
  y: roundTenth(MID + Math.sin(angle) * distance),
});

interface RuneRingProps {
  readonly r: number;
  readonly ticks: number;
  readonly turn: boolean;
  readonly reverse?: boolean;
}

/** The slow turn of a ring, clockwise or back, left out for readers who ask for less motion. */
function RingSpin({ turn: isTurning, reverse: isReversed = false }: Pick<RuneRingProps, "turn" | "reverse">) {
  if (!isTurning) return null;
  const from = `${isReversed ? 360 : 0} ${MID} ${MID}`;
  const to = `${isReversed ? 0 : 360} ${MID} ${MID}`;
  const duration = isReversed ? "160s" : "120s";
  return <animateTransform attributeName="transform" type="rotate" from={from} to={to} dur={duration} repeatCount="indefinite" />;
}

/** A ring of rune ticks that turns slowly around the gate. */
const RuneRing = ({ r, ticks, turn, reverse }: RuneRingProps) => {
  const tickLines = range(ticks).map((tickIndex) => {
    const angle = (tickIndex / ticks) * 2 * Math.PI;
    const isLong = tickIndex % LONG_TICK_EVERY === 0;
    const outer = pointAt(angle, r);
    const inner = pointAt(angle, r - (isLong ? LONG_TICK : SHORT_TICK));
    return <line key={tickIndex} x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} className={s.tick({ long: isLong })} />;
  });
  return (
    <g>
      {tickLines}
      <RingSpin turn={turn} reverse={reverse} />
    </g>
  );
};

/** The gate at the centre of the tree, where every first chapter starts, with the learner's tally. */
export function TreeHub({ model: { counts } }: { readonly model: CurriculumModel }) {
  const turn = !useReducedMotion();
  const understood = (counts.dipahami ?? 0) + (counts.dikuasai ?? 0);
  return (
    <div className={s.root()} style={HUB_STYLE} aria-hidden>
      <div className={s.aura()} />
      <svg width={BOX} height={BOX} className={s.svg()}>
        <circle cx={MID} cy={MID} r={MID - 4} className={s.outer()} />
        <RuneRing r={MID - 10} ticks={72} turn={turn} />
        <RuneRing r={HUB_R + 4} ticks={36} turn={turn} reverse />
      </svg>
      <div className={s.frame()} style={FRAME_STYLE}>
        <img src="/images/badges/begawan-openlogic.webp" alt="" className={s.image()} />
      </div>
      <div className={s.plaque()}>
        <span className={s.title()}>{tree.hubTitle}</span>
        <span className={s.stat()}>
          <b className={s.figure()}>{understood}</b>/{CURRICULUM_NODES.length} {tree.hubUnderstood}
          {" · "}
          <b className={s.figure()}>{counts.dikuasai ?? 0}</b> {tree.hubMastered}
          {" · "}
          <b className={s.figure()}>{counts.siap ?? 0}</b> {tree.hubReady}
        </span>
      </div>
    </div>
  );
}
