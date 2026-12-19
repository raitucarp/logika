"use client";

import React from "react";
import { flatMap, map, range, round, split, toNumber, trim } from "lodash-es";
import { match } from "ts-pattern";
import type { PaiDrawer } from "@/data/schema/pairing-lab";
import { zigzag } from "../labs/pai-math";
import type { StageLabels } from "./stage-kit";

export const PAI_VIEW = "0 0 880 330";

export const HUE = {
  wood: "#7A4E2D",
  front: "#D9B98C",
  edge: "#A87A4F",
  ink: "#F6F0E4",
  dark: "#3B2414",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  thread: "#C0392B",
  muted: "rgba(246,240,228,0.5)",
};

const nums = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), (s) => toNumber(trim(s)));

/** The running example from the stage labels: cabinet size, the drawer Bu Darmi names, and the code she asks for. */
export function exampleOf(t: StageLabels) {
  const [size] = nums(t.size, "5");
  const [n, m] = nums(t.target, "1,2");
  const [ask] = nums(t.askCode, "12");
  return { size, target: { n, m }, ask };
}

export type DrawerTone = "idle" | "lit" | "gold" | "teal" | "warn" | "aisle";

export interface DrawerCell {
  readonly label: string | null;
  readonly tone: DrawerTone;
}

const fillOf = (tone: DrawerTone) =>
  match(tone)
    .with("lit", () => "#CFE6DF")
    .with("gold", () => HUE.gold)
    .with("teal", () => HUE.teal)
    .with("warn", () => "#F6C9BD")
    .with("aisle", () => "#ECD3A3")
    .otherwise(() => HUE.front);

interface CabinetSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly size: number;
  readonly cellOf: (p: PaiDrawer) => DrawerCell;
  readonly rowsCaption?: string;
  readonly colsCaption?: string;
}

/** Centre of drawer ⟨n, m⟩ (row n down, column m right). */
export const centreOf = (x: number, y: number, cell: number, { m, n }: PaiDrawer) => ({
  cx: round(x + m * cell + cell / 2, 2),
  cy: round(y + n * cell + cell / 2, 2),
});

/** Engkong Liong's wall cabinet: a teak frame, row numbers on the left, column numbers on top, one drawer per pair. */
export function CabinetSvg({ x, y, cell, size, cellOf, rowsCaption, colsCaption }: CabinetSvgProps) {
  const w = size * cell;
  const rowsHeading = rowsCaption ? <text x={x - 30} y={y - 18} fill={HUE.muted} fontSize="13">{rowsCaption}</text> : null;
  const columnsHeading = colsCaption ? <text x={x + w} y={y - 18} textAnchor="end" fill={HUE.muted} fontSize="13">{colsCaption}</text> : null;
  const edgeNumbers = map(range(size), (i) => (
    <g key={`ax${i}`}>
      <text x={x - 22} y={y + i * cell + cell / 2 + 5} textAnchor="middle" fill={HUE.ink} fontSize="15" fontWeight="bold">{i}</text>
      <text x={x + i * cell + cell / 2} y={y - 14} textAnchor="middle" fill={HUE.ink} fontSize="15" fontWeight="bold">{i}</text>
    </g>
  ));
  const drawers = flatMap(range(size), (n) =>
    map(range(size), (m) => {
      const c = cellOf({ n, m });
      const { cx, cy } = centreOf(x, y, cell, { n, m });
      const drawerLabel = c.label !== null ? <text x={cx} y={cy + 5} textAnchor="middle" fill={HUE.dark} fontSize="17" fontWeight="bold">{c.label}</text> : null;
      return (
        <g key={`${n}-${m}`}>
          <rect x={x + m * cell + 3} y={y + n * cell + 3} width={cell - 6} height={cell - 6} rx="5" fill={fillOf(c.tone)} stroke={HUE.edge} strokeWidth="2" />
          <rect x={cx - 6} y={cy + cell * 0.22} width={12} height={3} rx="1.5" fill="#8A6420" opacity={0.7} />
          {drawerLabel}
        </g>
      );
    })
  );
  return (
    <g>
      <rect x={x - 8} y={y - 8} width={w + 16} height={w + 16} rx="10" fill={HUE.wood} />
      {rowsHeading}
      {columnsHeading}
      {edgeNumbers}
      {drawers}
    </g>
  );
}

/** The red counting thread through the drawers with codes 0, 1, …, upTo (partly drawn when `p` < 1). */
export function ThreadSvg({ x, y, cell, path, p }: { readonly x: number; readonly y: number; readonly cell: number; readonly path: PaiDrawer[]; readonly p: number }) {
  const shown = Math.max(1, Math.ceil(path.length * p));
  const pts = map(path.slice(0, shown), (q) => centreOf(x, y, cell, q));
  const d = map(pts, ({ cx, cy }, i) => `${i === 0 ? "M" : "L"}${cx} ${cy + 12}`).join(" ");
  return <path d={d} fill="none" stroke={HUE.thread} strokeWidth="2.5" strokeLinejoin="round" opacity={0.85} />;
}

/** Codes are written along the zig-zag; a drawer shows its code once the count has reached it. */
export const counted = (p: PaiDrawer, upTo: number) => zigzag(p) <= upTo;
