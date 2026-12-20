"use client";

import React from "react";
import { includes, indexOf } from "lodash-es";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphViewsConfiguration } from "@/data/schema/graphs-lab";
import { GraphArrowGraph } from "./GraphArrowGraph";
import { RelationSetPairGrid, type GridCell } from "./RelationSetPairGrid";
import { edgesToKeys, harborName } from "./graph-graph-math";
import { fillTex } from "./relation-set-math";
import { graph } from "./GraphsLabs.styles";

interface MapViewProps {
  readonly selected: string | null;
  readonly draw: GraphDrawCopy;
  readonly harbors: GraphHarbor[];
  readonly configuration: GraphViewsConfiguration;
  readonly mapHarbors: GraphHarbor[];
  readonly vertices: string[];
  readonly edges: GraphEdge[];
  readonly focus: GraphEdge | null;
  readonly tapNode: (vertex: string) => void;
  readonly setFocus: React.Dispatch<React.SetStateAction<GraphEdge | null>>;
}

/** The relation as a map with lanes. */
export function MapView({
  selected,
  draw,
  harbors,
  configuration,
  mapHarbors,
  vertices,
  edges,
  focus,
  tapNode,
  setFocus,
}: MapViewProps) {
  const drawHint = selected ? fillTex(draw.selectedTemplate, { v: harborName(harbors, selected) }) : draw.pickHint;
  return (
    <div className={graph.frame()}>
      <div className={graph.frameTitle()}>{configuration.drawingLabel}</div>
      <GraphArrowGraph
        harbors={mapHarbors}
        vertices={vertices}
        edges={edges}
        selected={selected}
        focus={focus}
        outsideTag={draw.outsideTag}
        onNodeClick={tapNode}
        onEdgeHover={setFocus}
      />
      <p className={graph.hint()}>{drawHint}</p>
    </div>
  );
}

interface TableViewProps {
  readonly focus: GraphEdge | null;
  readonly vertices: string[];
  readonly toggle: (from: string, to: string) => void;
  readonly configuration: GraphViewsConfiguration;
  readonly edges: GraphEdge[];
  readonly onCell: (cell: GridCell) => void;
}

/** The relation as a table of pairs. */
export function TableView({ focus, vertices, toggle, configuration, edges, onCell }: TableViewProps) {
  const gridFocus: GridCell =
    focus && includes(vertices, focus.from) && includes(vertices, focus.to)
      ? { row: indexOf(vertices, focus.from), column: indexOf(vertices, focus.to) }
      : null;
  const toggleCell = (index: number, innerIndex: number) => toggle(vertices[index], vertices[innerIndex]);
  return (
    <div className={graph.frame()}>
      <div className={graph.frameTitle()}>{configuration.gridLabel}</div>
      <RelationSetPairGrid
        labels={vertices}
        onKeys={edgesToKeys(vertices, edges)}
        cornerLabel={configuration.cornerLabel}
        focus={gridFocus}
        onFocus={onCell}
        onToggle={toggleCell}
      />
    </div>
  );
}
