"use client";

import React, { useId } from "react";
import { findIndex, flatMap, includes, map, max, some } from "lodash-es";
import { match } from "ts-pattern";
import type { EquLink } from "@/data/schema/equinumerosity-lab";
import type { MatchReport } from "./equ-math";
import { equ } from "./EquinumerosityLabs.styles";

export type TrayKind = "diner" | "plate" | "bowl";

export interface TrayColumn {
  readonly caption: string;
  readonly kind: TrayKind;
  readonly items: { id: string; text: string; isMarked?: boolean }[];
}

export interface TrayArrows {
  readonly from: number;
  readonly to: number;
  readonly links: EquLink[];
  /** Colours cords that break a rule (shared target, two cords from one member) and marks members left out. */
  readonly report?: Pick<MatchReport, "missing" | "doubled" | "shared" | "idle">;
}

const PITCH = 40;
const TOP = 48;
const PAD = 72;
const TEAL = "var(--accent-secondary)";
const CORAL = "var(--accent-primary)";
const INK = "var(--ink-primary)";

const fillOf = (kind: TrayKind) =>
  match(kind)
    .with("diner", () => "#f2c9a8")
    .with("plate", () => "#fbf6ec")
    .with("bowl", () => "#e9cf8a")
    .exhaustive();

/** Trays side by side, each a column of members, with cords (and arrowheads) from one tray to another. */
export function EquTrayDiagram({ columns, arrows }: { readonly columns: TrayColumn[]; readonly arrows: TrayArrows[] }) {
  const uid = useId().replace(/:/g, "");
  const longest = max(flatMap(columns, ({ items }) => map(items, ({ text }) => text.length))) ?? 6;
  const boxW = Math.max(64, longest * 8.6 + 22);
  const pitchX = boxW + 96;
  const W = 2 * PAD + (columns.length - 1) * pitchX + boxW - 64;
  const rows = max(map(columns, ({ items }) => items.length)) ?? 1;
  const H = TOP + rows * PITCH + 10;
  const cx = (col: number) => PAD + (boxW - 64) / 2 + col * pitchX;
  const cy = (col: number, id: string) => TOP + 16 + Math.max(0, findIndex(columns[col]?.items, { id })) * PITCH + ((rows - (columns[col]?.items.length ?? 0)) * PITCH) / 2;
  const has = (col: number, id: string) => findIndex(columns[col]?.items, { id }) >= 0;
  const lonely = ({ from, report, to }: TrayArrows, col: number, id: string) =>
    (col === from && (includes(report?.missing, id) || includes(report?.doubled, id))) || (col === to && includes(report?.idle, id));

  const svgStyle: React.CSSProperties = { minWidth: Math.round(W * 0.85) };
  const arrowHeads = map(["t", "c"], (k) => {
    const headFill = k === "t" ? TEAL : CORAL;
    return (
      <marker key={k} id={`${uid}${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill={headFill} />
      </marker>
    );
  });
  const columnNames = map(columns, ({ caption }, col) => (
    <text key={`cap${col}`} x={cx(col)} y={22} textAnchor="middle" fontSize="15" fontWeight="bold" fill="var(--ink-muted)">{caption}</text>
  ));
  const linkLines = flatMap(arrows, ({ links, from, to, report }, k) =>
    map(links, (l) => {
      if (!has(from, l.from) || !has(to, l.to)) return null;
      const isBad = includes(report?.doubled, l.from) || some(report?.shared, { to: l.to });
      const dir = to > from ? 1 : -1;
      const x1 = cx(from) + (dir * boxW) / 2;
      const x2 = cx(to) - (dir * boxW) / 2 - dir * 3;
      const linkStroke = isBad ? CORAL : TEAL;
      const linkHead = `url(#${uid}${isBad ? "c" : "t"})`;
      return (
        <line key={`${k}-${l.from}-${l.to}`} x1={x1} y1={cy(from, l.from)} x2={x2} y2={cy(to, l.to)} stroke={linkStroke} strokeWidth="2.5" markerEnd={linkHead} />
      );
    })
  );
  const itemBoxes = flatMap(columns, ({ items, kind }, col) =>
    map(items, ({ id, isMarked, text }) => {
      const isOdd = some(arrows, (a) => lonely(a, col, id));
      const boxStroke = match({ isOdd, isMarked })
        .with({ isOdd: true }, () => CORAL)
        .with({ isMarked: true }, () => "var(--accent-gold)")
        .otherwise(() => INK);
      const boxStrokeWidth = isOdd || isMarked ? 2.5 : 1.2;
      const boxDash = isOdd ? "4 3" : undefined;
      return (
        <g key={`${col}-${id}`}>
          <rect x={cx(col) - boxW / 2} y={cy(col, id) - 14} width={boxW} height={28} rx={14} fill={fillOf(kind)} stroke={boxStroke} strokeWidth={boxStrokeWidth} strokeDasharray={boxDash} />
          <text x={cx(col)} y={cy(col, id) + 5} textAnchor="middle" fontSize="14.5" fontWeight="bold" fill="#3b2414">{text}</text>
        </g>
      );
    })
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={equ.svg()} style={svgStyle} role="img">
      <defs>
        {arrowHeads}
      </defs>
      {columnNames}
      {linkLines}
      {itemBoxes}
    </svg>
  );
}
