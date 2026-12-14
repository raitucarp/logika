"use client";

import React, { useId } from "react";
import { findIndex, includes, map } from "lodash-es";
import type { FngMember } from "@/data/schema/function-graphs-lab";
import type { Dot } from "./fng-graph-math";

interface FngArrowDiagramProps {
  domain: FngMember[];
  codomain: FngMember[];
  dots: Dot[];
  /** Dots drawn faint and dashed (e.g. dropped by a restriction). */
  ghosts?: Dot[];
  /** Columns ringed in gold (e.g. the chosen C). */
  ringedX?: string[];
  /** Rows lit in gold (e.g. the image f[C]). */
  litY?: string[];
  domainName: string;
  codomainName: string;
}

const W = 300;
const LEFT = 78;
const RIGHT = 222;
const TOP = 46;
const GAP = 40;

const COLOR = {
  ink: "var(--ink-secondary)",
  wax: "var(--accent-secondary)",
  gold: "var(--accent-gold)",
  muted: "var(--ink-muted)",
};

/** Two ovals, the daerah asal on the left and the daerah kawan on the right, one arrow per dot. */
export function FngArrowDiagram({ domain, codomain, dots, ghosts = [], ringedX = [], litY = [], domainName, codomainName }: FngArrowDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const rows = Math.max(domain.length, codomain.length);
  const h = TOP + rows * GAP + 12;
  const yAt = (count: number, idx: number) => TOP + (rows - count) * (GAP / 2) + idx * GAP + GAP / 2;
  const leftY = (x: string) => yAt(domain.length, findIndex(domain, { id: x }));
  const rightY = (y: string) => yAt(codomain.length, findIndex(codomain, { id: y }));
  const arrow = (d: Dot, ghost: boolean) => {
    const [y1, y2] = [leftY(d.x), rightY(d.y)];
    return (
      <path
        key={`${ghost ? "g" : "a"}-${d.x}-${d.y}`}
        d={`M${LEFT + 14} ${y1} C${LEFT + 70} ${y1} ${RIGHT - 70} ${y2} ${RIGHT - 18} ${y2}`}
        stroke={ghost ? COLOR.muted : COLOR.wax}
        strokeWidth={ghost ? 1.6 : 2.4}
        strokeDasharray={ghost ? "4 4" : undefined}
        opacity={ghost ? 0.7 : 1}
        markerEnd={ghost ? undefined : `url(#${uid}-head)`}
        fill="none"
      />
    );
  };
  const node = (m: FngMember, cx: number, cy: number, lit: boolean) => (
    <g key={`${cx}-${m.id}`}>
      <circle cx={cx} cy={cy} r={13} fill={lit ? COLOR.gold : "var(--bg-surface)"} stroke={lit ? COLOR.gold : COLOR.ink} strokeWidth={lit ? 3 : 1.6} />
      <text x={cx} y={cy + 4.5} textAnchor="middle" fontSize="13" fontWeight="bold" fill={lit ? "#111827" : "var(--ink-primary)"}>{m.id}</text>
    </g>
  );

  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full select-none" fill="none">
      <defs>
        <marker id={`${uid}-head`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={COLOR.wax} />
        </marker>
      </defs>
      <ellipse cx={LEFT} cy={TOP + (rows * GAP) / 2} rx={34} ry={(rows * GAP) / 2 + 8} stroke={COLOR.ink} strokeWidth="1.4" />
      <ellipse cx={RIGHT} cy={TOP + (rows * GAP) / 2} rx={34} ry={(rows * GAP) / 2 + 8} stroke={COLOR.ink} strokeWidth="1.4" />
      <text x={LEFT} y={22} textAnchor="middle" fontSize="15" fontStyle="italic" fill="var(--ink-primary)">{domainName}</text>
      <text x={RIGHT} y={22} textAnchor="middle" fontSize="15" fontStyle="italic" fill="var(--ink-primary)">{codomainName}</text>
      {map(ghosts, (d) => arrow(d, true))}
      {map(dots, (d) => arrow(d, false))}
      {map(domain, (m, i) => node(m, LEFT, yAt(domain.length, i), includes(ringedX, m.id)))}
      {map(codomain, (m, i) => node(m, RIGHT, yAt(codomain.length, i), includes(litY, m.id)))}
    </svg>
  );
}
