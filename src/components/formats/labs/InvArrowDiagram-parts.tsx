"use client";

import React from "react";
import { includes } from "lodash-es";
import { match } from "ts-pattern";
import { inv } from "./InversesLabs.styles";

export const LEFT = 130;

export const RIGHT = 290;

export const TOP = 58;

export const GAP = 48;

export const NODE = { w: 50, h: 28 };

export const rowY = (i: number) => TOP + i * GAP;

export type Tone = "forth" | "back" | "warn";

export const TONE_COLOR: Record<Tone, string> = {
  forth: "var(--ink-secondary)",
  back: "var(--accent-gold)",
  warn: "var(--accent-primary)",
};

const press = (fn: () => void) => (e: React.KeyboardEvent) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  fn();
};

export const INV_ARROW_STEPS = {
  forth: { stroke: TONE_COLOR.forth, strokeWidth: 2 },
  back: { strokeWidth: 2.6, strokeDasharray: "7 4" },
  signPlate: {
    x: LEFT - NODE.w / 2,
    width: NODE.w,
    height: NODE.h,
    rx: NODE.h / 2,
    fill: "color-mix(in srgb, #d9b56a 35%, var(--bg-surface))",
  },
  signLabel: { x: LEFT, textAnchor: "middle", fontSize: "15", fontWeight: "700", fontStyle: "italic", fill: "var(--ink-primary)" },
  signName: { x: LEFT - NODE.w / 2 - 8, textAnchor: "end", fontSize: "13", fontWeight: "600", fill: "var(--ink-muted)" },
  spellingHalo: { x: RIGHT - NODE.w / 2 - 5, width: NODE.w + 10, height: NODE.h + 10, rx: 8, opacity: 0.35 },
  spellingPlate: { x: RIGHT - NODE.w / 2, width: NODE.w, height: NODE.h, rx: 4, fill: "var(--bg-surface)" },
  spellingLabel: { x: RIGHT, textAnchor: "middle", fontSize: "15", fontWeight: "700", fill: "var(--ink-primary)" },
  spellingName: { x: RIGHT + NODE.w / 2 + 8, fontSize: "13", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: { className: inv.diagramSvg(), fill: "none" },
  domainName: { x: LEFT, y: 24, textAnchor: "middle", fontSize: "15", fontWeight: "700", fill: "var(--accent-secondary)" },
  codomainName: { x: RIGHT, y: 24, textAnchor: "middle", fontSize: "15", fontWeight: "700", fill: "var(--accent-gold)" },
} as const;

interface SpellingNodeProps {
  readonly selected: string | null;
  readonly id: string;
  readonly lostSpellings: string[];
  readonly isReadOnly: boolean;
  readonly onSpelling: ((id: string) => void) | undefined;
  readonly unreached: string[];
  readonly i: number;
  readonly name: string;
}

/** One spelling of the codomain. */
export function SpellingNode({ selected, id, lostSpellings, isReadOnly, onSpelling, unreached, i, name }: SpellingNodeProps) {
  const stroke = match({ isPicked: selected === id, isLost: includes(lostSpellings, id) })
    .with({ isPicked: false, isLost: true }, () => "var(--accent-primary)")
    .otherwise(() => "var(--accent-gold)");
  const nodeRole = isReadOnly ? undefined : "button";
  const nodeTabIndex = isReadOnly ? undefined : 0;
  const clickSpelling = () => onSpelling?.(id);
  const pressSpelling = isReadOnly ? undefined : press(() => onSpelling?.(id));
  const haloFill = selected === id ? "var(--accent-gold)" : "transparent";
  const spellingStrokeWidth = includes(lostSpellings, id) ? 3 : 2.2;
  const spellingDash = includes(unreached, id) ? "5 3" : undefined;
  const spellingHaloY = rowY(i) - NODE.h / 2 - 5;
  const spellingPlateY = rowY(i) - NODE.h / 2;
  const spellingLabelY = rowY(i) + 5;
  const spellingNameY = rowY(i) + 5;
  return (
    <g
      role={nodeRole}
      tabIndex={nodeTabIndex}
      aria-label={name}
      className={inv.node({ readOnly: isReadOnly })}
      onClick={clickSpelling}
      onKeyDown={pressSpelling}
    >
      <rect {...INV_ARROW_STEPS.spellingHalo} y={spellingHaloY} fill={haloFill} />
      <rect
        {...INV_ARROW_STEPS.spellingPlate}
        y={spellingPlateY}
        stroke={stroke}
        strokeWidth={spellingStrokeWidth}
        strokeDasharray={spellingDash}
      />
      <text {...INV_ARROW_STEPS.spellingLabel} y={spellingLabelY}>
        {id}
      </text>
      <text {...INV_ARROW_STEPS.spellingName} y={spellingNameY}>
        {name}
      </text>
    </g>
  );
}

interface SignNodeProps {
  readonly lostSigns: string[];
  readonly id: string;
  readonly isReadOnly: boolean;
  readonly onSign: ((id: string) => void) | undefined;
  readonly i: number;
  readonly name: string;
}

/** One sign of the domain. */
export function SignNode({ lostSigns, id, isReadOnly, onSign, i, name }: SignNodeProps) {
  const isLost = includes(lostSigns, id);
  const nodeRole = isReadOnly ? undefined : "button";
  const nodeTabIndex = isReadOnly ? undefined : 0;
  const clickSign = () => onSign?.(id);
  const pressSign = isReadOnly ? undefined : press(() => onSign?.(id));
  const signStroke = isLost ? "var(--accent-primary)" : "var(--accent-secondary)";
  const signStrokeWidth = isLost ? 3 : 2.2;
  const signPlateY = rowY(i) - NODE.h / 2;
  const signLabelY = rowY(i) + 5;
  const signNameY = rowY(i) + 5;
  return (
    <g
      role={nodeRole}
      tabIndex={nodeTabIndex}
      aria-label={name}
      className={inv.node({ readOnly: isReadOnly })}
      onClick={clickSign}
      onKeyDown={pressSign}
    >
      <rect {...INV_ARROW_STEPS.signPlate} y={signPlateY} stroke={signStroke} strokeWidth={signStrokeWidth} />
      <text {...INV_ARROW_STEPS.signLabel} y={signLabelY}>
        {id}
      </text>
      <text {...INV_ARROW_STEPS.signName} y={signNameY}>
        {name}
      </text>
    </g>
  );
}
