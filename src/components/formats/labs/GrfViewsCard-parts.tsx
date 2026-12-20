"use client";

import React from "react";
import { includes, indexOf } from "lodash-es";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphViewsConfig } from "@/data/schema/graphs-lab";
import { GrfArrowGraph } from "./GrfArrowGraph";
import { RelSetPairGrid, type GridCell } from "./RelSetPairGrid";
import { edgesToKeys, harborName } from "./grf-graph-math";
import { fillTex } from "./relset-math";
import { grf } from "./GraphsLabs.styles";

interface MapViewProps {
  readonly selected: string | null;
  readonly draw: GraphDrawCopy;
  readonly harbors: GraphHarbor[];
  readonly config: GraphViewsConfig;
  readonly mapHarbors: GraphHarbor[];
  readonly vertices: string[];
  readonly edges: GraphEdge[];
  readonly focus: GraphEdge | null;
  readonly tapNode: (v: string) => void;
  readonly setFocus: React.Dispatch<React.SetStateAction<GraphEdge | null>>;
}

/** The relation as a map with lanes. */
export function MapView({ selected, draw, harbors, config, mapHarbors, vertices, edges, focus, tapNode, setFocus }: MapViewProps) {
  const drawHint = selected ? fillTex(draw.selectedTemplate, { v: harborName(harbors, selected) }) : draw.pickHint;
  return (
    <div className={grf.frame()}>
      <div className={grf.frameTitle()}>{config.drawingLabel}</div>
      <GrfArrowGraph
        harbors={mapHarbors}
        vertices={vertices}
        edges={edges}
        selected={selected}
        focus={focus}
        outsideTag={draw.outsideTag}
        onNodeClick={tapNode}
        onEdgeHover={setFocus}
      />
      <p className={grf.hint()}>{drawHint}</p>
    </div>
  );
}

interface TableViewProps {
  readonly focus: GraphEdge | null;
  readonly vertices: string[];
  readonly toggle: (from: string, to: string) => void;
  readonly config: GraphViewsConfig;
  readonly edges: GraphEdge[];
  readonly onCell: (cell: GridCell) => void;
}

/** The relation as a table of pairs. */
export function TableView({ focus, vertices, toggle, config, edges, onCell }: TableViewProps) {
  const gridFocus: GridCell =
    focus && includes(vertices, focus.from) && includes(vertices, focus.to)
      ? { i: indexOf(vertices, focus.from), j: indexOf(vertices, focus.to) }
      : null;
  const toggleCell = (i: number, j: number) => toggle(vertices[i], vertices[j]);
  return (
    <div className={grf.frame()}>
      <div className={grf.frameTitle()}>{config.gridLabel}</div>
      <RelSetPairGrid
        labels={vertices}
        onKeys={edgesToKeys(vertices, edges)}
        cornerLabel={config.cornerLabel}
        focus={gridFocus}
        onFocus={onCell}
        onToggle={toggleCell}
      />
    </div>
  );
}
