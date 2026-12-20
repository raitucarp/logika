"use client";

import React, { useId } from "react";
import { filter, indexOf, map, zipObject } from "lodash-es";
import type { EquivalenceHouse } from "@/data/schema/equivalence-lab";
import { arcPath, loopPath, nodePositions, type Pt } from "./prop-graph-geometry";
import { hasArrow, type Arrow } from "./eqv-relation-math";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { GHOST, EQV_KIN_GRAPH, HouseMark } from "./EqvKinGraph-parts";

interface EqvKinGraphProps {
  readonly houses: EquivalenceHouse[];
  readonly rel: Arrow[];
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

const straight = ({ x, y }: Pt, q: Pt) => `M ${x} ${y} L ${q.x} ${q.y}`;

const inList = (list: Arrow[], x: string, y: string) => hasArrow(list, x, y);

/** Houses on a ring; a two-way kin link is one plain line, a one-way link a curved arrow, a loop a petal. */
export function EqvKinGraph({ houses, rel, colorOf, hot = [], ghosts = [], selected = null, onNodeClick }: EqvKinGraphProps) {
  const uid = useId().replace(/:/g, "");
  const ids = map(houses, "id");
  const at = zipObject(ids, nodePositions(houses.length));
  const isReadOnly = !onNodeClick;
  const mutual = filter(rel, ([x, y]) => x !== y && hasArrow(rel, y, x) && indexOf(ids, x) < indexOf(ids, y));
  const oneWay = filter(rel, ([x, y]) => x !== y && !hasArrow(rel, y, x));
  const loops = filter(rel, ([x, y]) => x === y);
  const tone = (x: string, y: string) => (inList(hot, x, y) || inList(hot, y, x) ? HOT : INK);

  const press = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNodeClick?.(id);
  };

  const arrowHeads = map(
    [
      ["ink", INK],
      ["hot", HOT],
      ["ghost", GHOST],
    ],
    ([key, color]) => {
      const headId = `${uid}-${key}`;
      return <ArrowheadMarker key={key} id={headId} color={color} />;
    },
  );
  const loopArrows = map(loops, ([x]) => {
    const loopStroke = inList(hot, x, x) ? HOT : colorOf(x);
    const loopKey = `loop-${x}`;
    return <path key={loopKey} d={loopPath(at[x])} stroke={loopStroke} {...EQV_KIN_GRAPH.loop} />;
  });
  const mutualLines = map(mutual, ([x, y]) => {
    const mutualKey = `m-${x}-${y}`;
    return <path key={mutualKey} d={straight(at[x], at[y])} stroke={tone(x, y)} {...EQV_KIN_GRAPH.mutual} />;
  });
  const oneWayArrows = map(oneWay, ([x, y]) => {
    const isHot = inList(hot, x, y);
    const arrowStroke = isHot ? HOT : INK;
    const arrowWidth = isHot ? 3 : 2;
    const arrowHead = `url(#${uid}-${isHot ? "hot" : "ink"})`;
    const oneWayKey = `o-${x}-${y}`;
    return <path key={oneWayKey} d={arcPath(at[x], at[y])} stroke={arrowStroke} strokeWidth={arrowWidth} markerEnd={arrowHead} />;
  });
  const ghostArrows = map(ghosts, ([x, y]) => {
    const ghostPath = x === y ? loopPath(at[x]) : arcPath(at[x], at[y]);
    const ghostKey = `g-${x}-${y}`;
    const ghostMarkerEnd = `url(#${uid}-ghost)`;
    return <path key={ghostKey} d={ghostPath} {...EQV_KIN_GRAPH.ghost} markerEnd={ghostMarkerEnd} />;
  });
  const houseMarks = map(houses, (h) => (
    <HouseMark
      key={h.id}
      at={at}
      h={h}
      selected={selected}
      colorOf={colorOf}
      isReadOnly={isReadOnly}
      onNodeClick={onNodeClick}
      press={press}
    />
  ));
  return (
    <svg {...EQV_KIN_GRAPH.drawing}>
      <defs>{arrowHeads}</defs>

      {loopArrows}
      {mutualLines}
      {oneWayArrows}
      {ghostArrows}

      {houseMarks}
    </svg>
  );
}
