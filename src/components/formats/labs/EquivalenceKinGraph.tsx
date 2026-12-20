"use client";

import React, { useId } from "react";
import { filter, indexOf, map, zipObject } from "lodash-es";
import type { EquivalenceHouse } from "@/data/schema/equivalence-lab";
import { arcPath, loopPath, nodePositions, type Point } from "./prop-graph-geometry";
import { hasArrow, type Arrow } from "./equivalence-arrows";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { GHOST, EQUIVALENCE_KIN_GRAPH, HouseMark } from "./EquivalenceKinGraph-parts";

interface EquivalenceKinGraphProps {
  readonly houses: EquivalenceHouse[];
  readonly relation: Arrow[];
  /** Node colour per house id (kin-group colour, or neutral). */
  readonly colorOf: (id: string) => string;
  /** Pairs of a counter-example that are present (drawn red) … */
  readonly hot?: Arrow[];
  /** … and those whose absence breaks a rule (drawn dashed gold). */
  readonly ghosts?: Arrow[];
  readonly selected?: string | null;
  readonly onNodeClick?: (id: string) => void;
}

const INK = "var(--ink-secondary)";

const HOT = "var(--accent-primary)";

const straight = ({ x, y }: Point, otherPoint: Point) => `M ${x} ${y} L ${otherPoint.x} ${otherPoint.y}`;

const inList = (list: Arrow[], x: string, y: string) => hasArrow(list, x, y);

/** Houses on a ring; a two-way kin link is one plain line, a one-way link a curved arrow, a loop a petal. */
export function EquivalenceKinGraph({
  houses,
  relation,
  colorOf,
  hot = [],
  ghosts = [],
  selected = null,
  onNodeClick,
}: EquivalenceKinGraphProps) {
  const uniqueIdentifier = useId().replace(/:/g, "");
  const ids = map(houses, "id");
  const at = zipObject(ids, nodePositions(houses.length));
  const isReadOnly = !onNodeClick;
  const isMutualPair = ([x, y]: Arrow) => x !== y && hasArrow(relation, y, x) && indexOf(ids, x) < indexOf(ids, y);
  const mutual = filter(relation, isMutualPair);
  const isOneWayPair = ([x, y]: Arrow) => x !== y && !hasArrow(relation, y, x);
  const oneWay = filter(relation, isOneWayPair);
  const isLoop = ([x, y]: Arrow) => x === y;
  const loops = filter(relation, isLoop);
  const tone = (x: string, y: string) => (inList(hot, x, y) || inList(hot, y, x) ? HOT : INK);

  const press = (id: string) => (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onNodeClick?.(id);
  };
  const renderArrowHead = ([key, color]: string[]) => {
    const headId = `${uniqueIdentifier}-${key}`;
    return <ArrowheadMarker key={key} id={headId} color={color} />;
  };

  const arrowHeads = map(
    [
      ["ink", INK],
      ["hot", HOT],
      ["ghost", GHOST],
    ],
    renderArrowHead
  );
  const renderLoopArrow = ([x]: Arrow) => {
    const loopStroke = inList(hot, x, x) ? HOT : colorOf(x);
    const loopKey = `loop-${x}`;
    return <path key={loopKey} d={loopPath(at[x])} stroke={loopStroke} {...EQUIVALENCE_KIN_GRAPH.loop} />;
  };
  const loopArrows = map(loops, renderLoopArrow);
  const renderMutualLine = ([x, y]: Arrow) => {
    const mutualKey = `m-${x}-${y}`;
    return <path key={mutualKey} d={straight(at[x], at[y])} stroke={tone(x, y)} {...EQUIVALENCE_KIN_GRAPH.mutual} />;
  };
  const mutualLines = map(mutual, renderMutualLine);
  const renderOneWayArrow = ([x, y]: Arrow) => {
    const isHot = inList(hot, x, y);
    const arrowStroke = isHot ? HOT : INK;
    const arrowWidth = isHot ? 3 : 2;
    const arrowHead = `url(#${uniqueIdentifier}-${isHot ? "hot" : "ink"})`;
    const oneWayKey = `o-${x}-${y}`;
    return (
      <path
        key={oneWayKey}
        d={arcPath(at[x], at[y])}
        stroke={arrowStroke}
        strokeWidth={arrowWidth}
        markerEnd={arrowHead}
      />
    );
  };
  const oneWayArrows = map(oneWay, renderOneWayArrow);
  const renderGhostArrow = ([x, y]: Arrow) => {
    const ghostPath = x === y ? loopPath(at[x]) : arcPath(at[x], at[y]);
    const ghostKey = `g-${x}-${y}`;
    const ghostMarkerEnd = `url(#${uniqueIdentifier}-ghost)`;
    return <path key={ghostKey} d={ghostPath} {...EQUIVALENCE_KIN_GRAPH.ghost} markerEnd={ghostMarkerEnd} />;
  };
  const ghostArrows = map(ghosts, renderGhostArrow);
  const renderHouseMark = (house: EquivalenceHouse) => (
    <HouseMark
      key={house.id}
      at={at}
      house={house}
      selected={selected}
      colorOf={colorOf}
      isReadOnly={isReadOnly}
      onNodeClick={onNodeClick}
      press={press}
    />
  );
  const houseMarks = map(houses, renderHouseMark);
  return (
    <svg {...EQUIVALENCE_KIN_GRAPH.drawing}>
      <defs>{arrowHeads}</defs>

      {loopArrows}
      {mutualLines}
      {oneWayArrows}
      {ghostArrows}

      {houseMarks}
    </svg>
  );
}
