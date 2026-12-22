"use client";

import { find, includes, map, max, some, split, trim } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { HUE, MINI_CHAIN, MiniChainProps, Pair, rowY } from "./chain-scene-mini-chain";
import * as Drawing from "@/components/ui/Drawing";

export const list = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), trim);

/** Three columns of members, the arrows of f between A and B and of g between B and C, drawn in by progress. */
export function MiniChain(props: MiniChainProps) {
  const {
    uniqueIdentifier,
    x,
    y,
    span,
    gap,
    first,
    second,
    third,
    firstPairs,
    secondPairs,
    titles,
    firstProgress,
    secondProgress,
    fade = 1,
    litThird = [],
    litFirst = [],
  } = props;
  const rows = max([first.length, second.length, third.length, 1]) ?? 1;
  const centerY = (column: string[], id: string) => rowY(rows, column, id, y, gap);
  const otherColumns: [number, string[]][] = [
    [x, first],
    [x + span, second],
    [x + 2 * span, third],
  ];
  const arrow = (from: number, to: number, y1: number, y2: number, color: string, progress: number, key: string) => {
    const arrowHead = progress > 0.96 ? `url(#${uniqueIdentifier}-${color === HUE.gold ? "gold" : "head"})` : undefined;
    const arrowLine = {
      d: `M${from + 15} ${y1} C${from + span / 2} ${y1} ${to - span / 2} ${y2} ${to - 19} ${y2}`,
      strokeDashoffset: 1 - progress,
    };
    return (
      <Drawing.Path
        key={key}
        {...arrowLine}
        {...MINI_CHAIN.arrowLine}
        stroke={color}
        opacity={fade}
        markerEnd={arrowHead}
      />
    );
  };
  const firstImageOf = (id: string) => find(firstPairs, { x: id })?.y ?? "";
  const renderColumn = ([centerX, column]: [number, string[]], index: number) => {
    const columnKey = `col-${index}`;
    const columnTitleY = y - 36;
    const columnOval = { cx: centerX, cy: y + ((rows - 1) * gap) / 2, ry: (column.length * gap) / 2 + 6 };
    return (
      <Drawing.Group key={columnKey}>
        <Drawing.Text x={centerX} y={columnTitleY} {...MINI_CHAIN.columnTitle}>
          {titles[index]}
        </Drawing.Text>
        <Drawing.Ellipse {...columnOval} {...MINI_CHAIN.columnOval} />
      </Drawing.Group>
    );
  };
  const columns = map(otherColumns, renderColumn);
  const createFirstArrow = (pair: Pair) =>
    arrow(
      x,
      x + span,
      centerY(first, pair.x),
      centerY(second, pair.y),
      includes(litFirst, pair.x) ? HUE.gold : HUE.firstFunction,
      firstProgress,
      `f-${pair.x}`
    );
  const firstArrows = map(firstPairs, createFirstArrow);
  const createSecondArrow = (pair: Pair) => {
    const isSentToPair = (member: string) => firstImageOf(member) === pair.x;
    return arrow(
      x + span,
      x + 2 * span,
      centerY(second, pair.x),
      centerY(third, pair.y),
      some(litFirst, isSentToPair) ? HUE.gold : HUE.secondFunction,
      secondProgress,
      `g-${pair.x}`
    );
  };
  const secondArrows = map(secondPairs, createSecondArrow);
  const createDot = ([centerX, column]: [number, string[]], index: number) => {
    const renderChainMember = (id: string) => {
      const isLit = index === 2 && includes(litThird, id);
      const dotFill = isLit ? HUE.gold : HUE.lake;
      const dotTextFill = isLit ? "#0f172a" : HUE.ink;
      const memberKey = `n-${index}-${id}`;
      const memberTextY = centerY(column, id) + 5;
      return (
        <Drawing.Group key={memberKey}>
          <Drawing.Circle
            cx={centerX}
            cy={centerY(column, id)}
            {...MINI_CHAIN.memberDot}
            fill={dotFill}
            stroke={[HUE.firstFunction, HUE.ink, HUE.secondFunction][index]}
          />
          <Drawing.Text x={centerX} y={memberTextY} {...MINI_CHAIN.memberText} fill={dotTextFill}>
            {id}
          </Drawing.Text>
        </Drawing.Group>
      );
    };
    return map(column, renderChainMember);
  };
  const dots = map(otherColumns, createDot);
  const whiteHeadId = `${uniqueIdentifier}-head`;
  const goldHeadId = `${uniqueIdentifier}-gold`;
  return (
    <Drawing.Group>
      <Drawing.Definitions>
        <ArrowheadMarker id={whiteHeadId} color={HUE.ink} />
        <ArrowheadMarker id={goldHeadId} color={HUE.gold} />
      </Drawing.Definitions>
      {columns}
      {firstArrows}
      {secondArrows}
      {dots}
    </Drawing.Group>
  );
}
