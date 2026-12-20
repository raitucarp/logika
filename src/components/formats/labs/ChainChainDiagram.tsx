"use client";

import { useId } from "react";
import { findIndex, map, max } from "lodash-es";
import { ARROWHEADS, ArrowheadMarker } from "./ArrowheadMarker";
import {
  type ChainColumn,
  X,
  GAP,
  HUE,
  CHAIN_CHAIN_STEPS,
  ChainLeg,
  ChainNode,
  SetOval,
} from "./ChainChainDiagram-parts";
import type { ArrowKind, ChainChainDiagramProps, Column, Mapping } from "./chain-chain-diagram-types";

const COLUMNS = ["firstSet", "secondSet", "thirdSet"] as const;

const DIAGRAM_WIDTH = 420;

const TOP = 62;

/** Three ovals A, B, C side by side: the arrows of f between the first two, of g between the last two. */
export function ChainChainDiagram({
  sets,
  firstAssignment,
  secondAssignment,
  labels,
  traced = null,
  editing,
  selected = null,
  onNode,
}: ChainChainDiagramProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const rows = max([sets.firstSet.length, sets.secondSet.length, sets.thirdSet.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 44;
  const yOf = (column: ChainColumn, id: string) => {
    const list = sets[column];
    const isSoughtMember = (member: string) => member === id;
    return TOP + ((rows - list.length) * GAP) / 2 + findIndex(list, isSoughtMember) * GAP;
  };
  const legLook = (mapping: Mapping, isLit: boolean) => ({
    isLit,
    isFaint: editing !== undefined && editing !== mapping && !isLit,
    hue: isLit ? HUE.gold : HUE[mapping],
    head: `url(#${uniqueIdentifier}-${isLit ? "gold" : mapping})`,
  });
  const nodesOf = (column: ChainColumn, walked?: string) => {
    const renderChainNode = (id: string) => {
      const nodeKey = `${column}-${id}`;
      const isPicked = selected?.column === column && selected.id === id;
      return (
        <ChainNode
          key={nodeKey}
          column={column}
          id={id}
          y={yOf(column, id)}
          isPicked={isPicked}
          isLit={walked === id}
          onNode={onNode}
        />
      );
    };
    return map(sets[column], renderChainNode);
  };
  const ovalCenterY = TOP + ((rows - 1) * GAP) / 2;
  const renderArrowHead = (arrowKind: ArrowKind) => {
    const headId = `${uniqueIdentifier}-${arrowKind}`;
    return <ArrowheadMarker key={arrowKind} id={headId} color={HUE[arrowKind]} shape={ARROWHEADS.small} />;
  };

  const arrowHeads = map(["firstFunction", "secondFunction", "gold"] as const, renderArrowHead);
  const renderColumnName = (column: Column) => {
    const setNameKey = `t-${column}`;
    return (
      <text key={setNameKey} x={X[column]} {...CHAIN_CHAIN_STEPS.setName}>
        {labels[column]}
      </text>
    );
  };
  const columnNames = map(COLUMNS, renderColumnName);
  const renderFirstLeg = (x: string) => {
    const legKey = `f-${x}`;
    if (firstAssignment[x] === undefined) return null;
    const [start, end] = [
      { x: X.firstSet, y: yOf("firstSet", x) },
      { x: X.secondSet, y: yOf("secondSet", firstAssignment[x]) },
    ];
    const look = legLook("firstFunction", traced?.x === x);
    return <ChainLeg key={legKey} start={start} end={end} {...look} />;
  };
  const firstLegs = map(sets.firstSet, renderFirstLeg);
  const renderSecondLeg = (y: string) => {
    const legKey = `g-${y}`;
    if (secondAssignment[y] === undefined) return null;
    const [start, end] = [
      { x: X.secondSet, y: yOf("secondSet", y) },
      { x: X.thirdSet, y: yOf("thirdSet", secondAssignment[y]) },
    ];
    const look = legLook("secondFunction", traced?.y === y);
    return <ChainLeg key={legKey} start={start} end={end} {...look} />;
  };
  const secondLegs = map(sets.secondSet, renderSecondLeg);
  const renderColumn = (column: Column) => (
    <SetOval key={column} column={column} centerY={ovalCenterY} size={sets[column].length} />
  );
  const setOvals = map(COLUMNS, renderColumn);
  const startNodes = nodesOf("firstSet", traced?.x);
  const middleNodes = nodesOf("secondSet", traced?.y);
  const endNodes = nodesOf("thirdSet", traced?.z);
  const drawingViewBox = `0 0 ${DIAGRAM_WIDTH} ${height}`;
  return (
    <svg viewBox={drawingViewBox} {...CHAIN_CHAIN_STEPS.drawing}>
      <defs>{arrowHeads}</defs>
      {columnNames}
      <text {...CHAIN_CHAIN_STEPS.firstMapName}>{labels.firstFunction}</text>
      <text {...CHAIN_CHAIN_STEPS.secondMapName}>{labels.secondFunction}</text>
      {setOvals}
      {firstLegs}
      {secondLegs}
      {startNodes}
      {middleNodes}
      {endNodes}
    </svg>
  );
}
