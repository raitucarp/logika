"use client";

import React from "react";
import { includes } from "lodash-es";
import type { EquLink } from "@/data/schema/equinumerosity-lab";
import type { MatchReport } from "./equ-math";
import { equ } from "./EquinumerosityLabs.styles";

export interface RowMember {
  readonly id: string;
  readonly text: string;
}

export interface EquMatchRowsProps {
  readonly left: RowMember[];
  readonly right: RowMember[];
  readonly links: EquLink[];
  readonly report: Pick<MatchReport, "missing" | "doubled" | "shared" | "idle">;
  readonly leftCaption: string;
  readonly rightCaption: string;
  readonly chosen?: string | null;
  /** Links whose plate lies off the drawn row: the plate's text, and whether it lies to the left. */
  readonly stubs?: { from: string; text: string; isLeftward: boolean }[];
  /** Endless rows: "…" after the left row, after the right row, and before it too (ℤ). */
  readonly endless?: { isLeft: boolean; isRight: boolean; isRightBefore: boolean };
  readonly moreMark?: string;
  readonly onLeft?: (id: string) => void;
  readonly onRight?: (id: string) => void;
}

const TOP = 62;

const BOTTOM = 180;

export const H = 240;

export const TEAL = "var(--accent-secondary)";

export const CORAL = "var(--accent-primary)";

const INK = "var(--ink-primary)";

const MUTED = "var(--ink-muted)";

const keyDown = (fn?: () => void) => (e: React.KeyboardEvent) => {
  if (fn && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    fn();
  }
};

export const EQU_MATCH_ROWS = {
  link: { y1: TOP + 22, y2: BOTTOM - 14, strokeWidth: "3", strokeLinecap: "round" },
  stubLine: { y1: TOP + 22, y2: BOTTOM - 52, stroke: TEAL, strokeWidth: "3", strokeDasharray: "5 4", strokeLinecap: "round" },
  stubLabel: { y: BOTTOM - 36, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: TEAL },
  dinerRing: { className: "equ-ring", cy: TOP, r: 23, fill: "none", stroke: "var(--accent-gold)", strokeWidth: "3" },
  diner: { cy: TOP, r: 17, fill: "#b5553a" },
  dinerHead: { cy: TOP - 6, r: 6, fill: "#f3d9b5" },
  guestLabel: { y: TOP - 26, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: INK },
  plateRing: {
    className: "equ-ring",
    cy: BOTTOM,
    rx: 27,
    ry: 15,
    fill: "none",
    stroke: "var(--accent-gold)",
    strokeWidth: "3",
    opacity: 0,
  },
  plate: { cy: BOTTOM, rx: 21, ry: 10, fill: "#fbf6ec" },
  plateRim: { cy: BOTTOM, rx: 12, ry: 5, fill: "none", stroke: "#c9a46a", strokeWidth: "1.5" },
  plateLabel: { y: BOTTOM + 30, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: INK },
  moreGuests: { y: TOP + 6, textAnchor: "middle", fontSize: "20", fontWeight: "bold", fill: MUTED },
  morePlates: { y: BOTTOM + 6, textAnchor: "middle", fontSize: "20", fontWeight: "bold", fill: MUTED },
  earlierPlates: { x: 14, y: BOTTOM + 6, textAnchor: "middle", fontSize: "20", fontWeight: "bold", fill: MUTED },
  drawing: { className: equ.svg(), role: "group" },
  guestCaption: { x: 8, y: 16, fontSize: "13", fontWeight: "bold", fill: MUTED },
  plateCaption: { x: 8, y: H - 6, fontSize: "13", fontWeight: "bold", fill: MUTED },
} as const;

interface PlateProps {
  readonly xOf: (n: number, i: number) => number;
  readonly p: EquMatchRowsProps;
  readonly i: number;
  readonly id: string;
  readonly text: string;
}

/** One member of the lower row, dashed when nothing reaches it. */
export function Plate({ xOf, p, i, id, text }: PlateProps) {
  const x = xOf(p.right.length, i);
  const isIdle = includes(p.report.idle, id);
  const act = p.onRight ? () => p.onRight?.(id) : undefined;
  const nodeClassName = act ? equ.node() : undefined;
  const nodeTabIndex = act ? 0 : undefined;
  const nodeRole = act ? "button" : undefined;
  const plateStroke = isIdle ? CORAL : INK;
  const plateStrokeWidth = isIdle ? 3 : 1.5;
  const plateDash = isIdle ? "4 3" : undefined;
  return (
    <g className={nodeClassName} onClick={act} onKeyDown={keyDown(act)} tabIndex={nodeTabIndex} role={nodeRole} aria-label={text}>
      <ellipse {...EQU_MATCH_ROWS.plateRing} cx={x} />
      <ellipse cx={x} {...EQU_MATCH_ROWS.plate} stroke={plateStroke} strokeWidth={plateStrokeWidth} strokeDasharray={plateDash} />
      <ellipse cx={x} {...EQU_MATCH_ROWS.plateRim} />
      <text x={x} {...EQU_MATCH_ROWS.plateLabel}>
        {text}
      </text>
    </g>
  );
}

interface DinerProps {
  readonly xOf: (n: number, i: number) => number;
  readonly p: EquMatchRowsProps;
  readonly i: number;
  readonly id: string;
  readonly text: string;
}

/** One member of the upper row, dashed when it has no cord or too many. */
export function Diner({ xOf, p, i, id, text }: DinerProps) {
  const x = xOf(p.left.length, i);
  const isLonely = includes(p.report.missing, id) || includes(p.report.doubled, id);
  const act = p.onLeft ? () => p.onLeft?.(id) : undefined;
  const nodeClassName = act ? equ.node() : undefined;
  const nodeTabIndex = act ? 0 : undefined;
  const nodeRole = act ? "button" : undefined;
  const chosenOpacity = p.chosen === id ? 1 : 0;
  const dinerStroke = isLonely ? CORAL : INK;
  const dinerStrokeWidth = isLonely ? 3 : 1.5;
  const dinerDash = isLonely ? "4 3" : undefined;
  return (
    <g className={nodeClassName} onClick={act} onKeyDown={keyDown(act)} tabIndex={nodeTabIndex} role={nodeRole} aria-label={text}>
      <circle {...EQU_MATCH_ROWS.dinerRing} cx={x} opacity={chosenOpacity} />
      <circle cx={x} {...EQU_MATCH_ROWS.diner} stroke={dinerStroke} strokeWidth={dinerStrokeWidth} strokeDasharray={dinerDash} />
      <circle cx={x} {...EQU_MATCH_ROWS.dinerHead} />
      <text x={x} {...EQU_MATCH_ROWS.guestLabel}>
        {text}
      </text>
    </g>
  );
}
