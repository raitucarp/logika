"use client";

import { map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { OvalMap } from "./function-basics-scene-kit";
import { FUNCTION_BASICS_VIEW, listOf, type OvalArrow } from "./function-basics-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { RenderPanelStampInput, RenderPanelTitleInput } from "./function-basics-scene-define-types";
import * as Drawing from "@/components/ui/Drawing";

const PANEL = { width: 400, height: 214, y: 62 };
const panelX = (index: number) => 20 + index * 440;

const DEFINE_SCENE = {
  panelTitle: { y: 22, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  panelStamp: { y: 312, width: 180 },
  gradeMap: {
    uniqueIdentifier: "fnb-define-grade",
    x: panelX(0),
    y: PANEL.y,
    width: PANEL.width,
    height: PANEL.height,
  },
  parentMap: {
    uniqueIdentifier: "fnb-define-parent",
    x: panelX(1),
    y: PANEL.y,
    width: PANEL.width,
    height: PANEL.height,
  },
  rangeText: {
    x: panelX(0) + PANEL.width * 0.76,
    y: PANEL.y + PANEL.height + 10,
    textAnchor: "middle",
    fill: TONE_HEX.teal,
    fontSize: "15",
  },
} as const;

const renderPanelTitle = ({ title }: RenderPanelTitleInput, index: number) => {
  const panelTitleX = panelX(index) + PANEL.width / 2;
  return (
    <text key={index} x={panelTitleX} {...DEFINE_SCENE.panelTitle}>
      {title}
    </text>
  );
};
const renderPanelStamp = ({ stamp, tone, progress }: RenderPanelStampInput, index: number) => {
  const panelStampX = panelX(index) + PANEL.width / 2 - 90;
  return (
    <Stamp key={index} x={panelStampX} {...DEFINE_SCENE.panelStamp} text={stamp} tone={tone} progress={progress} />
  );
};

/** Babak 1: grade per student is a function (its daerah hasil lights up); parents per student is not. */
export function DefineScene({ frame, labels }: ActionProps) {
  const students = listOf(labels, "gradeLeft", "u,j,h,a");
  const grades = listOf(labels, "gradeRight", "A,B,C,D");
  const kids = listOf(labels, "parentLeft", "j,h,a");
  const parents = listOf(labels, "parentRight", "p,q,r,s,t");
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
  const createGradeArrow = ([first, second]: [number, number], index: number) => ({
    from: students[first],
    to: grades[second],
    progress: grow(frame, 6 + index * 8, 18 + index * 8),
    tone: "teal" as const,
  });
  const gradeArrows: OvalArrow[] = map(gradePairs, createGradeArrow);
  const createParentArrow = ([first, second]: [number, number], index: number) => ({
    from: kids[first],
    to: parents[second],
    progress: grow(frame, 46 + index * 6, 58 + index * 6),
    tone: frame > 78 ? ("coral" as const) : ("teal" as const),
  });
  const parentArrows: OvalArrow[] = map(parentPairs, createParentArrow);
  const panels = [
    { title: labels.gradeTitle, stamp: labels.functionStamp, tone: "teal" as const, progress: grow(frame, 56, 66) },
    {
      title: labels.parentTitle,
      stamp: labels.notFunctionStamp,
      tone: "coral" as const,
      progress: grow(frame, 90, 100),
    },
  ];
  const panelTitles = map(panels, renderPanelTitle);
  const createLitGrade = (gradeIndex: number) => grades[gradeIndex];
  const litGrades = map([0, 1, 2], createLitGrade);
  const panelStamps = map(panels, renderPanelStamp);
  const gradeMap = { leftNames: listOf(labels, "gradeLeftNames", ""), litProgress: grow(frame, 44, 56) };
  const parentMap = {
    leftNames: listOf(labels, "parentLeftNames", ""),
    rightNames: listOf(labels, "parentRightNames", ""),
    ringProgress: grow(frame, 78, 88),
  };
  const rangeTextOpacity = grow(frame, 44, 56);
  return (
    <Drawing.Canvas viewBox={FUNCTION_BASICS_VIEW} style={FULL_SIZE}>
      {panelTitles}
      <OvalMap
        {...DEFINE_SCENE.gradeMap}
        left={students}
        right={grades}
        {...gradeMap}
        arrows={gradeArrows}
        leftLabel={labels.domainLabel}
        rightLabel={labels.codomainLabel}
        lit={litGrades}
      />
      <OvalMap
        {...DEFINE_SCENE.parentMap}
        left={kids}
        right={parents}
        {...parentMap}
        arrows={parentArrows}
        leftLabel={labels.domainLabel}
        rightLabel={labels.codomainLabel}
        ringed={[kids[2]]}
      />
      <Drawing.Text {...DEFINE_SCENE.rangeText} opacity={rangeTextOpacity}>
        {labels.rangeLabel}
      </Drawing.Text>
      {panelStamps}
    </Drawing.Canvas>
  );
}
