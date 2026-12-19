"use client";

import React from "react";
import { map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit";
import { Stamp } from "./tre-scene-kit";
import { FNB_VIEW, OvalMap, listOf, type OvalArrow } from "./fnb-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const PANEL = { w: 400, h: 214, y: 62 };
const panelX = (i: number) => 20 + i * 440;

/** Babak 1: grade per student is a function (its daerah hasil lights up); parents per student is not. */
export function DefineScene({ frame, t }: ActProps) {
  const students = listOf(t, "gradeLeft", "u,j,h,a");
  const grades = listOf(t, "gradeRight", "A,B,C,D");
  const kids = listOf(t, "parentLeft", "j,h,a");
  const parents = listOf(t, "parentRight", "p,q,r,s,t");
  /** Utuh → A, Ijum → B, Ilham → A, Anang → C: one grade each; D is nobody's grade. */
  const gradePairs: [number, number][] = [[0, 0], [1, 1], [2, 0], [3, 2]];
  /** Ijum has two parents, Ilham three (with a stepfather), Anang none: zero, two or more. */
  const parentPairs: [number, number][] = [[0, 0], [0, 1], [1, 2], [1, 3], [1, 4]];
  const gradeArrows: OvalArrow[] = map(gradePairs, ([a, b], i) => ({ from: students[a], to: grades[b], p: grow(frame, 6 + i * 8, 18 + i * 8), tone: "teal" as const }));
  const parentArrows: OvalArrow[] = map(parentPairs, ([a, b], i) => ({
    from: kids[a], to: parents[b], p: grow(frame, 46 + i * 6, 58 + i * 6), tone: frame > 78 ? ("coral" as const) : ("teal" as const),
  }));
  const panels = [
    { title: t.gradeTitle, stamp: t.functionStamp, tone: "teal" as const, p: grow(frame, 56, 66) },
    { title: t.parentTitle, stamp: t.notFunctionStamp, tone: "coral" as const, p: grow(frame, 90, 100) },
  ];
  const panelTitles = map(panels, ({ title }, i) => (
    <text key={i} x={panelX(i) + PANEL.w / 2} y={22} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold">{title}</text>
  ));
  const litGrades = map([0, 1, 2], (i) => grades[i]);
  const panelStamps = map(panels, ({ stamp, tone, p }, i) => (
    <Stamp key={i} x={panelX(i) + PANEL.w / 2 - 90} y={312} width={180} text={stamp} tone={tone} p={p} />
  ));
  return (
    <svg viewBox={FNB_VIEW} style={FULL_SIZE}>
      {panelTitles}
      <OvalMap
        uid="fnb-define-grade"
        x={panelX(0)}
        y={PANEL.y}
        width={PANEL.w}
        height={PANEL.h}
        left={students}
        right={grades}
        leftNames={listOf(t, "gradeLeftNames", "")}
        arrows={gradeArrows}
        leftLabel={t.domainLabel}
        rightLabel={t.codomainLabel}
        lit={litGrades}
        litP={grow(frame, 44, 56)}
      />
      <OvalMap
        uid="fnb-define-parent"
        x={panelX(1)}
        y={PANEL.y}
        width={PANEL.w}
        height={PANEL.h}
        left={kids}
        right={parents}
        leftNames={listOf(t, "parentLeftNames", "")}
        rightNames={listOf(t, "parentRightNames", "")}
        arrows={parentArrows}
        leftLabel={t.domainLabel}
        rightLabel={t.codomainLabel}
        ringed={[kids[2]]}
        ringP={grow(frame, 78, 88)}
      />
      <text x={panelX(0) + PANEL.w * 0.76} y={PANEL.y + PANEL.h + 10} textAnchor="middle" fill={TONE_HEX.teal} fontSize="15" opacity={grow(frame, 44, 56)}>{t.rangeLabel}</text>
      {panelStamps}
    </svg>
  );
}
