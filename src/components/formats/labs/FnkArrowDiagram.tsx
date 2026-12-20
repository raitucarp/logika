"use client";

import React, { useId } from "react";
import { includes, map, max, some } from "lodash-es";
import { match } from "ts-pattern";
import type { FnkMember } from "@/data/schema/function-kinds-lab";
import type { Assignment, KindVerdict } from "./fnk-kind-math";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { LEFT, RIGHT, TOP, GAP, R, rowY, FNK_ARROW_STEPS, RolledMat, MatNode, DancerNode } from "./FnkArrowDiagram-parts";

interface FnkArrowDiagramProps {
  readonly dancers: FnkMember[];
  /** The codomain as shown (rolled mats are left out). */
  readonly mats: FnkMember[];
  /** Mats rolled away from the codomain, drawn faded under the row. */
  readonly rolled?: FnkMember[];
  readonly f: Assignment;
  readonly verdict: KindVerdict;
  readonly domainLabel: string;
  readonly codomainLabel: string;
  readonly selected?: string | null;
  readonly onDancer?: (id: string) => void;
  readonly onMat?: (id: string) => void;
}

const W = 400;

type Tone = "idle" | "warn" | "pick";

const TONE_COLOR: Record<Tone, string> = {
  idle: "var(--ink-secondary)",
  warn: "var(--accent-primary)",
  pick: "var(--accent-gold)",
};

const TONES: Tone[] = ["idle", "warn", "pick"];

/** Two ovals like the pictures of the lesson: dancers (A) on the left, mats (B) on the right, f as arrows. */
export function FnkArrowDiagram(props: FnkArrowDiagramProps) {
  const { dancers, mats, rolled = [], f, verdict, domainLabel, codomainLabel, selected = null, onDancer, onMat } = props;
  const uid = useId().replace(/:/g, "");
  const rows = max([dancers.length, mats.length + rolled.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 46;
  const matY = (id: string) => rowY(map(mats, "id").indexOf(id));
  const isShared = (mat: string) => some(verdict.shared, { mat });
  const ovalH = (n: number) => (Math.max(1, n - 1) * GAP) / 2 + 30;
  const isReadOnly = !onDancer;
  const press = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    fn();
  };

  const arrowHeads = map(TONES, (tone) => {
    const headId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={TONE_COLOR[tone]} />;
  });
  const arrowPaths = map(dancers, ({ id }, i) => {
    const to = f[id];
    if (!includes(map(mats, "id"), to)) return null;
    const tone: Tone = match({ isPicked: selected === id, isShared: isShared(to) })
      .with({ isPicked: true }, () => "pick" as const)
      .with({ isShared: true }, () => "warn" as const)
      .otherwise(() => "idle" as const);
    const [y1, y2] = [rowY(i), matY(to)];
    const arrowWidth = tone === "idle" ? 2 : 3;
    const arrow = {
      d: `M${LEFT + R + 2} ${y1} C${LEFT + 80} ${y1} ${RIGHT - 80} ${y2} ${RIGHT - R - 6} ${y2}`,
      markerEnd: `url(#${uid}-${tone})`,
    };
    return <path key={id} {...arrow} stroke={TONE_COLOR[tone]} strokeWidth={arrowWidth} />;
  });
  const dancerNodes = map(dancers, ({ id, name }, i) => (
    <DancerNode key={id} isReadOnly={isReadOnly} onDancer={onDancer} id={id} press={press} selected={selected} i={i} name={name} />
  ));
  const matNodes = map(mats, ({ id, name }, i) => (
    <MatNode key={id} verdict={verdict} id={id} isShared={isShared} isReadOnly={isReadOnly} onMat={onMat} press={press} i={i} name={name} />
  ));
  const rolledMats = map(rolled, ({ id, name }, i) => <RolledMat key={id} mats={mats} i={i} name={name} />);
  const drawingViewBox = `0 0 ${W} ${height}`;
  const domainOvalCy = rowY((dancers.length - 1) / 2);
  const codomainOvalCy = rowY((Math.max(mats.length, 1) - 1) / 2);
  return (
    <svg viewBox={drawingViewBox} {...FNK_ARROW_STEPS.drawing}>
      <defs>{arrowHeads}</defs>
      <text {...FNK_ARROW_STEPS.domainName}>{domainLabel}</text>
      <text {...FNK_ARROW_STEPS.codomainName}>{codomainLabel}</text>
      <ellipse {...FNK_ARROW_STEPS.domainOval} cy={domainOvalCy} ry={ovalH(dancers.length)} />
      <ellipse {...FNK_ARROW_STEPS.codomainOval} cy={codomainOvalCy} ry={ovalH(mats.length)} />

      {arrowPaths}

      {dancerNodes}

      {matNodes}

      {rolledMats}
    </svg>
  );
}
