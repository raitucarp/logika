"use client";

import React from "react";
import { filter, includes, map, range, times } from "lodash-es";
import { match } from "ts-pattern";
import { treeLayout, type TreeShape } from "@/components/formats/labs/tre-tree-math";
import { grow } from "./prop-scene-kit";
import { SKETCH_HEX, Stamp, TreeSketch, type SketchEdge, type SketchNode, type SketchTone } from "./tre-scene-kit";
import { TRE_VIEW } from "./tre-scenes";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** A piece of an infinite subtree of the 0/1 strings: the dead strings stop, the golden path never does. */
const STRINGS = ["", "0", "1", "00", "01", "10", "11", "010", "011", "0100", "0101"];
const PATH = ["", "0", "01", "010", "0101"];
const PANEL = { left: 40, width: 520, bottom: 296, row: 62 };

const SHAPE: TreeShape = {
  nodes: map(STRINGS, (s) => ({ id: s, label: s, name: s })),
  links: map(filter(STRINGS, (s) => s !== ""), (s) => ({ from: s.slice(0, -1), to: s })),
};

/** The fan: the root has a child for every n, and the n-th child carries a chain of n knots. */
function Fan({ frame, t }: ActProps) {
  const root = { x: 740, y: 296 };
  const fanBranches = times(6, (k) => {
    const x = 640 + k * 36;
    const p = grow(frame, 20 + k * 5, 30 + k * 5);
    const branchDots = map(range(k + 1), (j) => (
      <circle key={j} cx={x} cy={250 - j * 30} r={6} fill="#13202e" stroke={SKETCH_HEX.coral} strokeWidth="2.5" />
    ));
    const branchLine = k > 0 ? <line x1={x} y1={244} x2={x} y2={250 - k * 30 + 6} stroke={SKETCH_HEX.coral} strokeWidth="2" /> : null;
    return (
      <g key={k} opacity={p}>
        <line x1={root.x} y1={root.y - 8} x2={x} y2={250} stroke={SKETCH_HEX.coral} strokeWidth="2.5" />
        {branchDots}
        {branchLine}
      </g>
    );
  });
  return (
    <g>
      <text x={740} y={30} textAnchor="middle" fill={SKETCH_HEX.coral} fontSize="18" fontWeight="bold" opacity={grow(frame, 18, 28)}>{t.fanTitle}</text>
      {fanBranches}
      <text x={862} y={256} fill={SKETCH_HEX.coral} fontSize="22" opacity={grow(frame, 50, 60)}>…</text>
      <circle cx={root.x} cy={root.y} r={9} fill="#13202e" stroke={SKETCH_HEX.coral} strokeWidth="3" opacity={grow(frame, 16, 22)} />
      <Stamp x={630} y={62} width={230} text={t.fanStamp} tone="coral" p={grow(frame, 80, 90)} />
    </g>
  );
}

/** Babak 3: a finitely branching tree grows; following a child with endless descendants never gets stuck. */
export function KonigScene({ frame, t }: ActProps) {
  const { spots, slots } = treeLayout(SHAPE);
  const span = PANEL.width / slots;
  const deadP = grow(frame, 44, 54);
  const litAt = (s: string) => 54 + PATH.indexOf(s) * 9;
  const isLit = (s: string) => includes(PATH, s) && frame >= litAt(s);
  const toneOf = (s: string) =>
    match({ isLit: isLit(s), isDead: !includes(PATH, s) && deadP > 0.5 })
      .with({ isLit: true }, (): SketchTone => "gold")
      .with({ isDead: true }, (): SketchTone => "dim")
      .otherwise((): SketchTone => "teal");
  const nodes = map(STRINGS, (s): SketchNode => ({
    id: s,
    x: PANEL.left + (spots[s].slot + 0.5) * span,
    y: PANEL.bottom - spots[s].depth * PANEL.row,
    label: s === "" ? (t.emptyLabel ?? "") : s,
    p: grow(frame, 4 + s.length * 8, 12 + s.length * 8),
    tone: toneOf(s),
    glow: s === PATH[PATH.length - 1] ? grow(frame, 90, 98) : 0,
  }));
  const edges = map(SHAPE.links, ({ from, to }): SketchEdge => ({
    from,
    to,
    p: grow(frame, 4 + to.length * 8, 12 + to.length * 8),
    tone: toneOf(to),
  }));
  const tip = nodes[STRINGS.indexOf("0101")];
  const sideLabels = map(filter(nodes, ({ id }) => id !== "" && !includes(PATH, id)), ({ id, x, y }) => (
    <text key={`mark-${id}`} x={x} y={y - 22} textAnchor="middle" fill={SKETCH_HEX.dim} fontSize="12" fontWeight="bold" opacity={deadP}>{t.finiteMark}</text>
  ));
  return (
    <svg viewBox={TRE_VIEW} style={FULL_SIZE}>
      <text x={PANEL.left + PANEL.width / 2} y={30} textAnchor="middle" fill={SKETCH_HEX.gold} fontSize="18" fontWeight="bold" opacity={grow(frame, 4, 14)}>{t.binaryTitle}</text>
      <TreeSketch nodes={nodes} edges={edges} r={16} fontSize={13} />
      <g opacity={grow(frame, 92, 100)} stroke={SKETCH_HEX.gold} strokeWidth="3" strokeDasharray="4 6">
        <line x1={tip.x} y1={tip.y - 18} x2={tip.x - 18} y2={tip.y - 46} />
        <line x1={tip.x} y1={tip.y - 18} x2={tip.x + 18} y2={tip.y - 46} />
      </g>
      <text x={tip.x + 26} y={tip.y - 30} fill={SKETCH_HEX.gold} fontSize="20" fontWeight="bold" opacity={grow(frame, 92, 100)}>{t.infiniteMark}</text>
      {sideLabels}
      <Fan frame={frame} t={t} />
      <Stamp x={330} y={78} width={220} text={t.konigStamp} tone="gold" p={grow(frame, 98, 108)} />
    </svg>
  );
}
