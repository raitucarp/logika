"use client";

import React, { useId } from "react";
import { findIndex, flatMap, includes, map, max, some } from "lodash-es";
import { match } from "ts-pattern";
import type { EquLink } from "@/data/schema/equinumerosity-lab";
import type { MatchReport } from "./equ-math";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { PICTURE_ROLE } from "./lab-looks";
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

const EQU_TRAY_STEPS = {
  columnName: { y: 22, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: "var(--ink-muted)" },
  link: { strokeWidth: "2.5" },
  itemBox: { height: 28, rx: 14 },
  itemLabel: { textAnchor: "middle", fontSize: "14.5", fontWeight: "bold", fill: "#3b2414" },
} as const;

/** Trays side by side, each a column of members, with cords (and arrowheads) from one tray to another. */
export function EquTrayDiagram({ columns, arrows }: { readonly columns: readonly TrayColumn[]; readonly arrows: readonly TrayArrows[] }) {
  const uid = useId().replace(/:/g, "");
  const longest = max(flatMap(columns, ({ items }) => map(items, ({ text }) => text.length))) ?? 6;
  const boxW = Math.max(64, longest * 8.6 + 22);
  const pitchX = boxW + 96;
  const W = 2 * PAD + (columns.length - 1) * pitchX + boxW - 64;
  const rows = max(map(columns, ({ items }) => items.length)) ?? 1;
  const H = TOP + rows * PITCH + 10;
  const cx = (col: number) => PAD + (boxW - 64) / 2 + col * pitchX;
  const cy = (col: number, id: string) =>
    TOP + 16 + Math.max(0, findIndex(columns[col]?.items, { id })) * PITCH + ((rows - (columns[col]?.items.length ?? 0)) * PITCH) / 2;
  const has = (col: number, id: string) => findIndex(columns[col]?.items, { id }) >= 0;
  const lonely = ({ from, report, to }: TrayArrows, col: number, id: string) =>
    (col === from && (includes(report?.missing, id) || includes(report?.doubled, id))) || (col === to && includes(report?.idle, id));

  const svgStyle: React.CSSProperties = { minWidth: Math.round(W * 0.85) };
  const arrowHeads = map(["t", "c"], (k) => {
    const headFill = k === "t" ? TEAL : CORAL;
    const headId = `${uid}${k}`;
    return <ArrowheadMarker key={k} id={headId} color={headFill} shape={ARROWHEADS.flush} />;
  });
  const columnNames = map(columns, ({ caption }, col) => {
    const columnNameKey = `cap${col}`;
    return (
      <text key={columnNameKey} x={cx(col)} {...EQU_TRAY_STEPS.columnName}>
        {caption}
      </text>
    );
  });
  const linkLines = flatMap(arrows, ({ links, from, to, report }, k) =>
    map(links, (l) => {
      if (!has(from, l.from) || !has(to, l.to)) return null;
      const isBad = includes(report?.doubled, l.from) || some(report?.shared, { to: l.to });
      const dir = to > from ? 1 : -1;
      const x1 = cx(from) + (dir * boxW) / 2;
      const x2 = cx(to) - (dir * boxW) / 2 - dir * 3;
      const linkStroke = isBad ? CORAL : TEAL;
      const linkHead = `url(#${uid}${isBad ? "c" : "t"})`;
      const linkKey = `${k}-${l.from}-${l.to}`;
      return (
        <line
          key={linkKey}
          x1={x1}
          y1={cy(from, l.from)}
          x2={x2}
          y2={cy(to, l.to)}
          stroke={linkStroke}
          {...EQU_TRAY_STEPS.link}
          markerEnd={linkHead}
        />
      );
    }),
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
      const itemKey = `${col}-${id}`;
      const itemBox = { x: cx(col) - boxW / 2, y: cy(col, id) - 14, width: boxW };
      const itemLabelY = cy(col, id) + 5;
      return (
        <g key={itemKey}>
          <rect
            {...itemBox}
            {...EQU_TRAY_STEPS.itemBox}
            fill={fillOf(kind)}
            stroke={boxStroke}
            strokeWidth={boxStrokeWidth}
            strokeDasharray={boxDash}
          />
          <text x={cx(col)} y={itemLabelY} {...EQU_TRAY_STEPS.itemLabel}>
            {text}
          </text>
        </g>
      );
    }),
  );
  const drawingViewBox = `0 0 ${W} ${H}`;
  return (
    <svg viewBox={drawingViewBox} className={equ.svg()} style={svgStyle} role={PICTURE_ROLE}>
      <defs>{arrowHeads}</defs>
      {columnNames}
      {linkLines}
      {itemBoxes}
    </svg>
  );
}
