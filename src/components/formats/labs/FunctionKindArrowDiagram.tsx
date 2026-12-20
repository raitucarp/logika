"use client";

import React, { useId } from "react";
import { includes, map, max, some } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionKindMember } from "@/data/schema/function-kinds-lab";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { RolledMaterial, MaterialNode, DancerNode } from "./FunctionKindArrowDiagram-parts";
import { LEFT, RIGHT, TOP, GAP, NODE_RADIUS, rowY, FUNCTION_KIND_ARROW_STEPS } from "./function-kind-arrow-steps";
import type { FunctionKindArrowDiagramProps, Tone } from "./function-kind-arrow-diagram-types";

const DRAWING_WIDTH = 400;

const TONE_COLOR: Record<Tone, string> = {
  idle: "var(--ink-secondary)",
  warn: "var(--accent-primary)",
  pick: "var(--accent-gold)",
};

const TONES: Tone[] = ["idle", "warn", "pick"];

const whenPicked = () => "pick" as const;
const whenShared = () => "warn" as const;
const otherwiseTone = () => "idle" as const;

/** Two ovals like the pictures of the lesson: dancers (A) on the left, mats (B) on the right, f as arrows. */
export function FunctionKindArrowDiagram(props: FunctionKindArrowDiagramProps) {
  const {
    dancers,
    rugs,
    rolled = [],
    assignment,
    verdict,
    domainLabel,
    codomainLabel,
    selected = null,
    onDancer,
    onRug,
  } = props;
  const uniqueIdentifier = useId().replace(/:/g, "");
  const rows = max([dancers.length, rugs.length + rolled.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 46;
  const materialY = (id: string) => rowY(map(rugs, "id").indexOf(id));
  const isShared = (seat: string) => some(verdict.shared, { seat });
  const ovalHeight = (memberCount: number) => (Math.max(1, memberCount - 1) * GAP) / 2 + 30;
  const isReadOnly = !onDancer;
  const press = (mapping: VoidFunction) => (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    mapping();
  };
  const renderArrowHead = (tone: Tone) => {
    const headId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={TONE_COLOR[tone]} />;
  };

  const arrowHeads = map(TONES, renderArrowHead);
  const renderArrowPath = ({ id }: FunctionKindMember, index: number) => {
    const to = assignment[id];
    if (!includes(map(rugs, "id"), to)) return null;
    const tone: Tone = match({ isPicked: selected === id, isShared: isShared(to) })
      .with({ isPicked: true }, whenPicked)
      .with({ isShared: true }, whenShared)
      .otherwise(otherwiseTone);
    const [y1, y2] = [rowY(index), materialY(to)];
    const arrowWidth = tone === "idle" ? 2 : 3;
    const arrow = {
      d: `M${LEFT + NODE_RADIUS + 2} ${y1} C${LEFT + 80} ${y1} ${RIGHT - 80} ${y2} ${RIGHT - NODE_RADIUS - 6} ${y2}`,
      markerEnd: `url(#${uniqueIdentifier}-${tone})`,
    };
    return <path key={id} {...arrow} stroke={TONE_COLOR[tone]} strokeWidth={arrowWidth} />;
  };
  const arrowPaths = map(dancers, renderArrowPath);
  const renderDancerNode = ({ id, name }: FunctionKindMember, index: number) => (
    <DancerNode
      key={id}
      isReadOnly={isReadOnly}
      onDancer={onDancer}
      id={id}
      press={press}
      selected={selected}
      rowIndex={index}
      name={name}
    />
  );
  const dancerNodes = map(dancers, renderDancerNode);
  const renderMaterialNode = ({ id, name }: FunctionKindMember, index: number) => (
    <MaterialNode
      key={id}
      verdict={verdict}
      id={id}
      isShared={isShared}
      isReadOnly={isReadOnly}
      onRug={onRug}
      press={press}
      rowIndex={index}
      name={name}
    />
  );
  const materialNodes = map(rugs, renderMaterialNode);
  const renderRolledMaterial = ({ id, name }: FunctionKindMember, index: number) => (
    <RolledMaterial key={id} rugs={rugs} rowIndex={index} name={name} />
  );
  const rolledMaterials = map(rolled, renderRolledMaterial);
  const drawingViewBox = `0 0 ${DRAWING_WIDTH} ${height}`;
  const domainOvalCenterY = rowY((dancers.length - 1) / 2);
  const codomainOvalCenterY = rowY((Math.max(rugs.length, 1) - 1) / 2);
  return (
    <svg viewBox={drawingViewBox} {...FUNCTION_KIND_ARROW_STEPS.drawing}>
      <defs>{arrowHeads}</defs>
      <text {...FUNCTION_KIND_ARROW_STEPS.domainName}>{domainLabel}</text>
      <text {...FUNCTION_KIND_ARROW_STEPS.codomainName}>{codomainLabel}</text>
      <ellipse {...FUNCTION_KIND_ARROW_STEPS.domainOval} cy={domainOvalCenterY} ry={ovalHeight(dancers.length)} />
      <ellipse {...FUNCTION_KIND_ARROW_STEPS.codomainOval} cy={codomainOvalCenterY} ry={ovalHeight(rugs.length)} />

      {arrowPaths}

      {dancerNodes}

      {materialNodes}

      {rolledMaterials}
    </svg>
  );
}
