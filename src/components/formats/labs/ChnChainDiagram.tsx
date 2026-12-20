"use client";

import React, { useId } from "react";
import { findIndex, map, max } from "lodash-es";
import type { Assignment } from "./fnk-kind-math";
import type { ChainSets, Leg } from "./chn-chain-math";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import { type ChainColumn, X, GAP, HUE, CHN_CHAIN_STEPS, ChainLeg, ChainNode, SetOval } from "./ChnChainDiagram-parts";

interface ChnChainDiagramProps {
  readonly sets: ChainSets;
  readonly f: Assignment;
  readonly g: Assignment;
  /** KaTeX-free letters drawn on the picture. */
  readonly labels: { a: string; b: string; c: string; f: string; g: string };
  /** The walk shown in gold, if any. */
  readonly traced?: Leg | null;
  /** Which arrows are being redrawn (the other function is drawn fainter). */
  readonly editing?: "f" | "g";
  readonly selected?: { column: ChainColumn; id: string } | null;
  readonly onNode?: (column: ChainColumn, id: string) => void;
}

const COLUMNS = ["a", "b", "c"] as const;

const W = 420;

const TOP = 62;

/** Three ovals A, B, C side by side: the arrows of f between the first two, of g between the last two. */
export function ChnChainDiagram({ sets, f, g, labels, traced = null, editing, selected = null, onNode }: ChnChainDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const rows = max([sets.a.length, sets.b.length, sets.c.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 44;
  const yOf = (col: ChainColumn, id: string) => {
    const list = sets[col];
    return TOP + ((rows - list.length) * GAP) / 2 + findIndex(list, (m) => m === id) * GAP;
  };
  const legLook = (fn: "f" | "g", isLit: boolean) => ({
    isLit,
    isFaint: editing !== undefined && editing !== fn && !isLit,
    hue: isLit ? HUE.gold : HUE[fn],
    head: `url(#${uid}-${isLit ? "gold" : fn})`,
  });
  const nodesOf = (column: ChainColumn, walked?: string) =>
    map(sets[column], (id) => {
      const nodeKey = `${column}-${id}`;
      const isPicked = selected?.column === column && selected.id === id;
      return (
        <ChainNode key={nodeKey} column={column} id={id} y={yOf(column, id)} isPicked={isPicked} isLit={walked === id} onNode={onNode} />
      );
    });
  const ovalCy = TOP + ((rows - 1) * GAP) / 2;

  const arrowHeads = map(["f", "g", "gold"] as const, (k) => {
    const headId = `${uid}-${k}`;
    return <ArrowheadMarker key={k} id={headId} color={HUE[k]} shape={ARROWHEADS.small} />;
  });
  const columnNames = map(COLUMNS, (col) => {
    const setNameKey = `t-${col}`;
    return (
      <text key={setNameKey} x={X[col]} {...CHN_CHAIN_STEPS.setName}>
        {labels[col]}
      </text>
    );
  });
  const firstLegs = map(sets.a, (x) => {
    const legKey = `f-${x}`;
    if (f[x] === undefined) return null;
    const [start, end] = [
      { x: X.a, y: yOf("a", x) },
      { x: X.b, y: yOf("b", f[x]) },
    ];
    const look = legLook("f", traced?.x === x);
    return <ChainLeg key={legKey} start={start} end={end} {...look} />;
  });
  const secondLegs = map(sets.b, (y) => {
    const legKey = `g-${y}`;
    if (g[y] === undefined) return null;
    const [start, end] = [
      { x: X.b, y: yOf("b", y) },
      { x: X.c, y: yOf("c", g[y]) },
    ];
    const look = legLook("g", traced?.y === y);
    return <ChainLeg key={legKey} start={start} end={end} {...look} />;
  });
  const setOvals = map(COLUMNS, (column) => <SetOval key={column} column={column} cy={ovalCy} size={sets[column].length} />);
  const startNodes = nodesOf("a", traced?.x);
  const middleNodes = nodesOf("b", traced?.y);
  const endNodes = nodesOf("c", traced?.z);
  const drawingViewBox = `0 0 ${W} ${height}`;
  return (
    <svg viewBox={drawingViewBox} {...CHN_CHAIN_STEPS.drawing}>
      <defs>{arrowHeads}</defs>
      {columnNames}
      <text {...CHN_CHAIN_STEPS.firstMapName}>{labels.f}</text>
      <text {...CHN_CHAIN_STEPS.secondMapName}>{labels.g}</text>
      {setOvals}
      {firstLegs}
      {secondLegs}
      {startNodes}
      {middleNodes}
      {endNodes}
    </svg>
  );
}
