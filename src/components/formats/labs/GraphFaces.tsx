import React from "react";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphViewsConfiguration } from "@/data/schema/graphs-lab";
import { GraphPairList } from "./GraphPairList";
import { type GridCell } from "./RelationSetPairGrid";
import { graph } from "./GraphsLabs.styles";
import { MapView, TableView } from "./GraphViewsCard-parts";

interface GraphFacesProps {
  readonly configuration: GraphViewsConfiguration;
  readonly harbors: GraphHarbor[];
  readonly mapHarbors: GraphHarbor[];
  readonly draw: GraphDrawCopy;
  readonly vertices: string[];
  readonly edges: GraphEdge[];
  readonly selected: string | null;
  readonly focus: GraphEdge | null;
  readonly setFocus: React.Dispatch<React.SetStateAction<GraphEdge | null>>;
  readonly toggle: (from: string, to: string) => void;
  readonly tapNode: (vertex: string) => void;
}

/** The three faces of one graph: its list of pairs, its table and its map. */
export function GraphFaces({
  configuration,
  harbors,
  mapHarbors,
  draw,
  vertices,
  edges,
  selected,
  focus,
  setFocus,
  toggle,
  tapNode,
}: GraphFacesProps) {
  const onCell = (cell: GridCell) => setFocus(cell ? { from: vertices[cell.row], to: vertices[cell.column] } : null);
  return (
    <div className={graph.views()}>
      <GraphPairList
        configuration={configuration}
        vertices={vertices}
        edges={edges}
        focus={focus}
        onFocus={setFocus}
        onToggle={toggle}
      />
      <TableView
        focus={focus}
        vertices={vertices}
        toggle={toggle}
        configuration={configuration}
        edges={edges}
        onCell={onCell}
      />
      <MapView
        selected={selected}
        draw={draw}
        harbors={harbors}
        configuration={configuration}
        mapHarbors={mapHarbors}
        vertices={vertices}
        edges={edges}
        focus={focus}
        tapNode={tapNode}
        setFocus={setFocus}
      />
    </div>
  );
}
