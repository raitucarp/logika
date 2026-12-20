"use client";

import React from "react";
import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { FnkMember } from "@/data/schema/function-kinds-lab";
import type { KindVerdict } from "./fnk-kind-math";
import { fnk } from "./FunctionKindsLabs.styles";

export const LEFT = 118;

export const RIGHT = 282;

export const TOP = 58;

export const GAP = 44;

export const R = 15;

export const rowY = (i: number) => TOP + i * GAP;

export const FNK_ARROW_STEPS = {
  dancerHalo: { cx: LEFT, r: R + 5, opacity: 0.35 },
  dancerDisc: { cx: LEFT, r: R, fill: "var(--bg-surface)", strokeWidth: 2.4 },
  dancerLabel: { x: LEFT, textAnchor: "middle", fontSize: "16", fontWeight: "700", fontStyle: "italic", fill: "var(--ink-primary)" },
  dancerName: { x: LEFT - R - 10, textAnchor: "end", fontSize: "15", fontWeight: "600", fill: "var(--ink-muted)" },
  matBox: { x: RIGHT - R, width: R * 2, height: R * 2 - 4, rx: 5, strokeWidth: 2.4 },
  matLabel: { x: RIGHT, textAnchor: "middle", fontSize: "16", fontWeight: "700", fill: "var(--ink-primary)" },
  matName: { x: RIGHT + R + 10, fontSize: "15", fontWeight: "600" },
  spareMat: { opacity: 0.4 },
  spareBox: { x: RIGHT - R, width: R * 2, height: 16, rx: 8, stroke: "var(--ink-muted)", strokeWidth: 1.6, strokeDasharray: "3 3" },
  spareName: { x: RIGHT + R + 10, fontSize: "15", fill: "var(--ink-muted)" },
  drawing: { className: fnk.diagramSvg(), fill: "none" },
  domainName: { x: LEFT, y: 22, textAnchor: "middle", fontSize: "15", fontWeight: "700", fill: "var(--accent-secondary)" },
  codomainName: { x: RIGHT, y: 22, textAnchor: "middle", fontSize: "15", fontWeight: "700", fill: "var(--accent-gold)" },
  domainOval: { cx: LEFT, rx: 40, stroke: "var(--accent-secondary)", strokeWidth: 2, opacity: 0.5 },
  codomainOval: { cx: RIGHT, rx: 40, stroke: "var(--accent-gold)", strokeWidth: 2, opacity: 0.6 },
} as const;

interface RolledMatProps {
  readonly mats: FnkMember[];
  readonly i: number;
  readonly name: string;
}

/** A mat rolled up and laid aside, outside the codomain. */
export function RolledMat({ mats, i, name }: RolledMatProps) {
  const spareBoxY = rowY(mats.length + i) - 8;
  const spareNameY = rowY(mats.length + i) + 5;
  return (
    <g {...FNK_ARROW_STEPS.spareMat}>
      <rect {...FNK_ARROW_STEPS.spareBox} y={spareBoxY} />
      <text {...FNK_ARROW_STEPS.spareName} y={spareNameY}>
        {name}
      </text>
    </g>
  );
}

interface MatNodeProps {
  readonly verdict: KindVerdict;
  readonly id: string;
  readonly isShared: (mat: string) => boolean;
  readonly isReadOnly: boolean;
  readonly onMat: ((id: string) => void) | undefined;
  readonly press: (fn: () => void) => (e: React.KeyboardEvent) => void;
  readonly i: number;
  readonly name: string;
}

/** One mat of B, marked when it is empty or shared. */
export function MatNode({ verdict, id, isShared, isReadOnly, onMat, press, i, name }: MatNodeProps) {
  const isEmptyMat = includes(verdict.emptyMats, id);
  const stroke = match({ isEmptyMat, isShared: isShared(id) })
    .with({ isEmptyMat: true }, () => "var(--accent-primary)")
    .with({ isShared: true }, () => "var(--accent-gold)")
    .otherwise(() => "var(--accent-secondary)");
  const nodeRole = isReadOnly ? undefined : "button";
  const nodeTabIndex = isReadOnly ? undefined : 0;
  const clickMat = () => onMat?.(id);
  const pressMat = isReadOnly ? undefined : press(() => onMat?.(id));
  const matFill = isShared(id) ? "color-mix(in srgb, var(--accent-gold) 30%, var(--bg-surface))" : "var(--bg-surface)";
  const matDash = isEmptyMat ? "4 3" : undefined;
  const matTextFill = isEmptyMat ? "var(--accent-primary)" : "var(--ink-muted)";
  const matBoxY = rowY(i) - R + 2;
  const matLabelY = rowY(i) + 5;
  const matNameY = rowY(i) + 5;
  return (
    <g
      role={nodeRole}
      tabIndex={nodeTabIndex}
      aria-label={name}
      className={fnk.node({ readOnly: isReadOnly })}
      onClick={clickMat}
      onKeyDown={pressMat}
    >
      <rect {...FNK_ARROW_STEPS.matBox} y={matBoxY} fill={matFill} stroke={stroke} strokeDasharray={matDash} />
      <text {...FNK_ARROW_STEPS.matLabel} y={matLabelY}>
        {id}
      </text>
      <text {...FNK_ARROW_STEPS.matName} y={matNameY} fill={matTextFill}>
        {name}
      </text>
    </g>
  );
}

interface DancerNodeProps {
  readonly isReadOnly: boolean;
  readonly onDancer: ((id: string) => void) | undefined;
  readonly id: string;
  readonly press: (fn: () => void) => (e: React.KeyboardEvent) => void;
  readonly selected: string | null;
  readonly i: number;
  readonly name: string;
}

/** One dancer of A, lit when picked. */
export function DancerNode({ isReadOnly, onDancer, id, press, selected, i, name }: DancerNodeProps) {
  const nodeRole = isReadOnly ? undefined : "button";
  const nodeTabIndex = isReadOnly ? undefined : 0;
  const clickDancer = () => onDancer?.(id);
  const pressDancer = isReadOnly ? undefined : press(() => onDancer?.(id));
  const dancerFill = selected === id ? "var(--accent-gold)" : "transparent";
  const dancerStroke = selected === id ? "var(--accent-gold)" : "var(--accent-secondary)";
  const dancerLabelY = rowY(i) + 5;
  const dancerNameY = rowY(i) + 4;
  return (
    <g
      role={nodeRole}
      tabIndex={nodeTabIndex}
      aria-label={name}
      className={fnk.node({ readOnly: isReadOnly })}
      onClick={clickDancer}
      onKeyDown={pressDancer}
    >
      <circle {...FNK_ARROW_STEPS.dancerHalo} cy={rowY(i)} fill={dancerFill} />
      <circle {...FNK_ARROW_STEPS.dancerDisc} cy={rowY(i)} stroke={dancerStroke} />
      <text {...FNK_ARROW_STEPS.dancerLabel} y={dancerLabelY}>
        {id}
      </text>
      <text {...FNK_ARROW_STEPS.dancerName} y={dancerNameY}>
        {name}
      </text>
    </g>
  );
}
