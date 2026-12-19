"use client";

import React from "react";
import { map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { Stamp } from "./tre-scene-kit";
import { OvalMap } from "./fnb-scene-kit";
import { FNB_VIEW, listOf, type OvalArrow } from "./fnb-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const PANEL = { w: 400, h: 214, y: 62 };
const panelX = (i: number) => 20 + i * 440;

const DEFINE_SCENE = {
  panelTitle: { y: 22, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  panelStamp: { y: 312, width: 180 },
  gradeMap: { uid: "fnb-define-grade", x: panelX(0), y: PANEL.y, width: PANEL.w, height: PANEL.h },
  parentMap: { uid: "fnb-define-parent", x: panelX(1), y: PANEL.y, width: PANEL.w, height: PANEL.h },
  rangeText: { x: panelX(0) + PANEL.w * 0.76, y: PANEL.y + PANEL.h + 10, textAnchor: "middle", fill: TONE_HEX.teal, fontSize: "15" },
} as const;

/** Babak 1: grade per student is a function (its daerah hasil lights up); parents per student is not. */
export function DefineScene({ frame, t }: ActProps) {
  const students = listOf(t, "gradeLeft", "u,j,h,a");
  const grades = listOf(t, "gradeRight", "A,B,C,D");
  const kids = listOf(t, "parentLeft", "j,h,a");
  const parents = listOf(t, "parentRight", "p,q,r,s,t");
  /** Utuh → A, Ijum → B, Ilham → A, Anang → C: one grade each; D is nobody's grade. */
  const gradePairs: [number, number][] = [
    [0, 0],
    [1, 1],
    [2, 0],
    [3, 2],
  ];
  /** Ijum has two parents, Ilham three (with a stepfather), Anang none: zero, two or more. */
  const parentPairs: [number, number][] = [
    [0, 0],
    [0, 1],
    [1, 2],
    [1, 3],
    [1, 4],
  ];
  const gradeArrows: OvalArrow[] = map(gradePairs, ([a, b], i) => ({
    from: students[a],
    to: grades[b],
    p: grow(frame, 6 + i * 8, 18 + i * 8),
    tone: "teal" as const,
  }));
  const parentArrows: OvalArrow[] = map(parentPairs, ([a, b], i) => ({
    from: kids[a],
    to: parents[b],
    p: grow(frame, 46 + i * 6, 58 + i * 6),
    tone: frame > 78 ? ("coral" as const) : ("teal" as const),
  }));
  const panels = [
    { title: t.gradeTitle, stamp: t.functionStamp, tone: "teal" as const, p: grow(frame, 56, 66) },
    { title: t.parentTitle, stamp: t.notFunctionStamp, tone: "coral" as const, p: grow(frame, 90, 100) },
  ];
  const panelTitles = map(panels, ({ title }, i) => {
    const panelTitleX = panelX(i) + PANEL.w / 2;
    return (
      <text key={i} x={panelTitleX} {...DEFINE_SCENE.panelTitle}>
        {title}
      </text>
    );
  });
  const litGrades = map([0, 1, 2], (i) => grades[i]);
  const panelStamps = map(panels, ({ stamp, tone, p }, i) => {
    const panelStampX = panelX(i) + PANEL.w / 2 - 90;
    return <Stamp key={i} x={panelStampX} {...DEFINE_SCENE.panelStamp} text={stamp} tone={tone} p={p} />;
  });
  const gradeMap = { leftNames: listOf(t, "gradeLeftNames", ""), litP: grow(frame, 44, 56) };
  const parentMap = {
    leftNames: listOf(t, "parentLeftNames", ""),
    rightNames: listOf(t, "parentRightNames", ""),
    ringP: grow(frame, 78, 88),
  };
  const rangeTextOpacity = grow(frame, 44, 56);
  return (
    <svg viewBox={FNB_VIEW} style={FULL_SIZE}>
      {panelTitles}
      <OvalMap
        {...DEFINE_SCENE.gradeMap}
        left={students}
        right={grades}
        {...gradeMap}
        arrows={gradeArrows}
        leftLabel={t.domainLabel}
        rightLabel={t.codomainLabel}
        lit={litGrades}
      />
      <OvalMap
        {...DEFINE_SCENE.parentMap}
        left={kids}
        right={parents}
        {...parentMap}
        arrows={parentArrows}
        leftLabel={t.domainLabel}
        rightLabel={t.codomainLabel}
        ringed={[kids[2]]}
      />
      <text {...DEFINE_SCENE.rangeText} opacity={rangeTextOpacity}>
        {t.rangeLabel}
      </text>
      {panelStamps}
    </svg>
  );
}
