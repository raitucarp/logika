"use client";

import React from "react";
import { find, map, max } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { CHN_VIEW, HUE, MiniChain, list, pairsOf, rowY } from "./chn-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X = 120;
const Y = 92;
const SPAN = 190;
const GAP = 50;

/** Babak 1: the arrows of f, then of g, are drawn; then each walk is replaced by one direct arrow of g ∘ f. */
export function ChainScene({ frame, t }: ActProps) {
  const a = list(t.a, "a,b,c,d");
  const b = list(t.b, "p,q,r");
  const c = list(t.c, "u,v");
  const f = pairsOf(a, list(t.fValues, "p,p,q,r"));
  const g = pairsOf(b, list(t.gValues, "u,v,v"));
  const rows = max([a.length, b.length, c.length, 1]) ?? 1;
  const zOf = (x: string) => find(g, { x: find(f, { x })?.y ?? "" })?.y ?? "";
  const direct = grow(frame, 58, 80);

  const directArrows = map(a, (x) => {
    const [y1, y2] = [rowY(rows, a, x, Y, GAP), rowY(rows, c, zOf(x), Y, GAP)];
    const arrowHead = direct > 0.96 ? "url(#chn-chain-gold)" : undefined;
    return (
      <path key={`d-${x}`} d={`M${X + 15} ${y1} C${X + SPAN * 0.7} ${y1 - 50} ${X + SPAN * 1.3} ${y2 - 50} ${X + 2 * SPAN - 19} ${y2}`} pathLength={1}
        strokeDasharray="1" strokeDashoffset={1 - direct} stroke={HUE.gold} strokeWidth="3" fill="none" markerEnd={arrowHead} />
    );
  });
  const assignmentLines = map(a, (x, i) => (
    <text key={`w-${x}`} x={640} y={110 + i * 34} fill={HUE.ink} fontSize="19" opacity={grow(frame, 62 + i * 6, 70 + i * 6)}>
      {`${x} → ${find(f, { x })?.y ?? ""} → ${zOf(x)}`}
    </text>
  ));
  return (
    <svg viewBox={CHN_VIEW} style={FULL_SIZE}>
      <MiniChain
        uid="chn-chain"
        x={X}
        y={Y}
        span={SPAN}
        gap={GAP}
        a={a}
        b={b}
        c={c}
        f={f}
        g={g}
        titles={[t.aTitle, t.bTitle, t.cTitle]}
        pF={grow(frame, 6, 30)}
        pG={grow(frame, 30, 54)}
        dim={1 - direct * 0.7}
      />
      {directArrows}
      <text x={X + SPAN} y={20} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold" opacity={direct}>{t.gfTag}</text>
      {assignmentLines}
      <text x={440} y={318} textAnchor="middle" fill={HUE.ink} fontSize="17" opacity={grow(frame, 88, 100)}>{t.listing}</text>
    </svg>
  );
}
