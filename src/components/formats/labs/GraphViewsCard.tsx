"use client";

import React, { useMemo, useState } from "react";
import { filter, includes, isEmpty, join, map } from "lodash-es";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphViewsConfiguration } from "@/data/schema/graphs-lab";
import { RichLine } from "./RichLine";
import { harborName, isolatedOf, toggleVertex } from "./graph-graph-math";
import { fillTex } from "./relation-set-math";
import { useGraphEdges } from "./use-graph-edges";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { graph } from "./GraphsLabs.styles";
import { GraphFaces } from "./GraphFaces";
import { GraphFocusReadout } from "./GraphFocusReadout";
import { GraphHarborPicker } from "./GraphHarborPicker";

interface GraphViewsCardProps {
  readonly configuration: GraphViewsConfiguration;
  readonly harbors: GraphHarbor[];
  readonly draw: GraphDrawCopy;
}

/** Lab 1: one graph ⟨V, E⟩ shown three ways at once; editing any face updates the other two. */
export function GraphViewsCard({ configuration, harbors, draw }: GraphViewsCardProps) {
  const mapHarbors = useMemo(() => {
    const isInHarbors = ({ id }: GraphHarbor) => includes(configuration.harbors, id);
    return filter(harbors, isInHarbors);
  }, [harbors, configuration.harbors]);
  const order = useMemo(() => map(mapHarbors, "id"), [mapHarbors]);
  const [vertices, setVertices] = useState<string[]>(configuration.startVertices);
  const { edges, selected, clickNode, toggle, replace } = useGraphEdges(order, configuration.startEdges);
  const [focus, setFocus] = useState<GraphEdge | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);

  const isolated = isolatedOf(vertices, edges);

  const flipHarbor = (vertex: string) => {
    const next = toggleVertex(order, vertices, edges, vertex);
    setBlocked(next === null ? vertex : null);
    if (next !== null) setVertices(next);
  };
  const tapNode = (vertex: string) => {
    if (includes(vertices, vertex)) clickNode(vertex);
  };
  const clearEdges = () => replace([]);
  const blockedNote =
    blocked !== null ? (
      <RichLine
        className={graph.warn()}
        text={fillTex(configuration.blockedTemplate, { v: harborName(harbors, blocked) })}
      />
    ) : null;
  const isolatedText = fillTex(configuration.isolatedTemplate, { list: join(isolated, ", ") });
  const isolatedNote = !isEmpty(isolated) ? <RichLine className={graph.gold()} text={isolatedText} /> : null;

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <GraphHarborPicker
        configuration={configuration}
        mapHarbors={mapHarbors}
        vertices={vertices}
        flipHarbor={flipHarbor}
        clearLabel={draw.clearLabel}
        onClear={clearEdges}
      />
      {blockedNote}
      {isolatedNote}

      <GraphFaces
        configuration={configuration}
        harbors={harbors}
        mapHarbors={mapHarbors}
        draw={draw}
        vertices={vertices}
        edges={edges}
        selected={selected}
        focus={focus}
        setFocus={setFocus}
        toggle={toggle}
        tapNode={tapNode}
      />

      <GraphFocusReadout configuration={configuration} edges={edges} focus={focus} />
      <RichLine className={graph.note()} text={configuration.synchronizationNote} />
    </LabCard>
  );
}
