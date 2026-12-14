"use client";

import React, { useId } from "react";
import { findIndex, flatMap, includes, map, max, some } from "lodash-es";
import { match } from "ts-pattern";
import type { EquLink } from "@/data/schema/equinumerosity-lab";
import type { MatchReport } from "./equ-math";
import { equ } from "./EquinumerosityLabs.styles";

export type TrayKind = "diner" | "plate" | "bowl";

export interface TrayColumn {
  caption: string;
  kind: TrayKind;
  items: { id: string; text: string; mark?: boolean }[];
}

export interface TrayArrows {
  from: number;
  to: number;
  links: EquLink[];
  /** Colours cords that break a rule (shared target, two cords from one member) and marks members left out. */
  report?: Pick<MatchReport, "missing" | "doubled" | "shared" | "idle">;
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
export function EquTrayDiagram({ columns, arrows }: { columns: TrayColumn[]; arrows: TrayArrows[] }) {
  const uid = useId().replace(/:/g, "");
  const longest = max(flatMap(columns, (c) => map(c.items, (i) => i.text.length))) ?? 6;
  const boxW = Math.max(64, longest * 8.6 + 22);
  const pitchX = boxW + 96;
  const W = 2 * PAD + (columns.length - 1) * pitchX + boxW - 64;
  const rows = max(map(columns, (c) => c.items.length)) ?? 1;
  const H = TOP + rows * PITCH + 10;
  const cx = (col: number) => PAD + (boxW - 64) / 2 + col * pitchX;
  const cy = (col: number, id: string) => TOP + 16 + Math.max(0, findIndex(columns[col]?.items, { id })) * PITCH + ((rows - (columns[col]?.items.length ?? 0)) * PITCH) / 2;
  const has = (col: number, id: string) => findIndex(columns[col]?.items, { id }) >= 0;
  const lonely = (a: TrayArrows, col: number, id: string) =>
    (col === a.from && (includes(a.report?.missing, id) || includes(a.report?.doubled, id))) || (col === a.to && includes(a.report?.idle, id));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={equ.svg()} style={{ minWidth: Math.round(W * 0.85) }} role="img">
      <defs>
        {map(["t", "c"], (k) => (
          <marker key={k} id={`${uid}${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={k === "t" ? TEAL : CORAL} />
          </marker>
        ))}
      </defs>
      {map(columns, (c, col) => (
        <text key={`cap${col}`} x={cx(col)} y={22} textAnchor="middle" fontSize="15" fontWeight="bold" fill="var(--ink-muted)">{c.caption}</text>
      ))}
      {flatMap(arrows, (a, k) =>
        map(a.links, (l) => {
          if (!has(a.from, l.from) || !has(a.to, l.to)) return null;
          const bad = includes(a.report?.doubled, l.from) || some(a.report?.shared, { to: l.to });
          const dir = a.to > a.from ? 1 : -1;
          const x1 = cx(a.from) + (dir * boxW) / 2;
          const x2 = cx(a.to) - (dir * boxW) / 2 - dir * 3;
          return (
            <line key={`${k}-${l.from}-${l.to}`} x1={x1} y1={cy(a.from, l.from)} x2={x2} y2={cy(a.to, l.to)} stroke={bad ? CORAL : TEAL} strokeWidth="2.5" markerEnd={`url(#${uid}${bad ? "c" : "t"})`} />
          );
        })
      )}
      {flatMap(columns, (c, col) =>
        map(c.items, (it) => {
          const odd = some(arrows, (a) => lonely(a, col, it.id));
          return (
            <g key={`${col}-${it.id}`}>
              <rect x={cx(col) - boxW / 2} y={cy(col, it.id) - 14} width={boxW} height={28} rx={14} fill={fillOf(c.kind)} stroke={odd ? CORAL : it.mark ? "var(--accent-gold)" : INK} strokeWidth={odd || it.mark ? 2.5 : 1.2} strokeDasharray={odd ? "4 3" : undefined} />
              <text x={cx(col)} y={cy(col, it.id) + 5} textAnchor="middle" fontSize="14.5" fontWeight="bold" fill="#3b2414">{it.text}</text>
            </g>
          );
        })
      )}
    </svg>
  );
}
