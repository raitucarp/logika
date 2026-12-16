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

/** A ring of rune ticks that turns slowly around the gate. */
const RuneRing = ({ r, ticks, turn, reverse }: { r: number; ticks: number; turn: boolean; reverse?: boolean }) => (
  <g>
    {range(ticks).map((i) => {
      const a = (i / ticks) * 2 * Math.PI;
      const long = i % 4 === 0;
      const at = (d: number) => ({ x: Math.round((MID + Math.cos(a) * d) * 10) / 10, y: Math.round((MID + Math.sin(a) * d) * 10) / 10 });
      const [p, q] = [at(r), at(r - (long ? 14 : 7))];
      return (
        <line
          key={i}
          x1={p.x}
          y1={p.y}
          x2={q.x}
          y2={q.y}
          className={s.tick({ long })}
        />
      );
    })}
    {turn && (
      <animateTransform
        attributeName="transform"
        type="rotate"
        from={`${reverse ? 360 : 0} ${MID} ${MID}`}
        to={`${reverse ? 0 : 360} ${MID} ${MID}`}
        dur={reverse ? "160s" : "120s"}
        repeatCount="indefinite"
      />
    )}
  </g>
);

/** The gate at the centre of the tree, where every first chapter starts, with the learner's tally. */
export function TreeHub({ model }: { model: CurriculumModel }) {
  const turn = !useReducedMotion();
  const understood = (model.counts.dipahami ?? 0) + (model.counts.dikuasai ?? 0);
  return (
    <div className={s.root()} style={{ left: CENTRE.x - MID, top: CENTRE.y - MID, width: BOX, height: BOX }} aria-hidden>
      <div className={s.aura()} />
      <svg width={BOX} height={BOX} className={s.svg()}>
        <circle cx={MID} cy={MID} r={MID - 4} className={s.outer()} />
        <RuneRing r={MID - 10} ticks={72} turn={turn} />
        <RuneRing r={HUB_R + 4} ticks={36} turn={turn} reverse />
      </svg>
      <div className={s.frame()} style={{ inset: MID - HUB_R + 10 }}>
        <img src="/images/badges/begawan-openlogic.webp" alt="" className={s.image()} />
      </div>
      <div className={s.plaque()}>
        <span className={s.title()}>{tree.hubTitle}</span>
        <span className={s.stat()}>
          <b className={s.figure()}>{understood}</b>/{CURRICULUM_NODES.length} {tree.hubUnderstood}
          {" · "}
          <b className={s.figure()}>{model.counts.dikuasai ?? 0}</b> {tree.hubMastered}
          {" · "}
          <b className={s.figure()}>{model.counts.siap ?? 0}</b> {tree.hubReady}
        </span>
      </div>
    </div>
  );
}
