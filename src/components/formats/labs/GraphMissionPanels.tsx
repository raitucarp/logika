"use client";

import React from "react";
import { match } from "ts-pattern";
import type { GraphEdge, GraphHarbor, GraphMission, GraphMissionsConfiguration } from "@/data/schema/graphs-lab";
import { FormulaBox } from "./FormulaBox";
import { GraphArrowGraph } from "./GraphArrowGraph";
import { RelationSetPairGrid } from "./RelationSetPairGrid";
import { edgeSetTex, edgesToKeys, vertexSetTex } from "./graph-graph-math";
import { graph } from "./GraphsLabs.styles";

interface GivenProps {
  readonly mission: GraphMission;
  readonly harbors: GraphHarbor[];
  readonly configuration: GraphMissionsConfiguration;
}

/** What the mission hands over: the old map (read missions) or the sets V and E (draw missions). */
export function GraphMissionGiven({ mission, harbors, configuration }: GivenProps) {
  const whenReadGiven = () => (
    <div className={graph.frame()}>
      <div className={graph.frameTitle()}>{configuration.givenMapLabel}</div>
      <GraphArrowGraph harbors={harbors} vertices={mission.vertices} edges={mission.edges} />
    </div>
  );
  const otherwiseDrawGiven = () => {
    const ruleTex = mission.ruleTex ?? edgeSetTex(mission.edges);
    return (
      <div className={graph.frame()}>
        <div className={graph.frameTitle()}>{configuration.givenSetLabel}</div>
        <FormulaBox className={graph.setBox()} tex={vertexSetTex(mission.vertices)} />
        <FormulaBox className={graph.setBox()} tex={ruleTex} />
      </div>
    );
  };
  return match(mission.mode).with("read", whenReadGiven).otherwise(otherwiseDrawGiven);
}

interface AttemptProps extends GivenProps {
  readonly attempt: GraphEdge[];
  readonly selected: string | null;
  readonly hint: string;
  readonly onToggle: (from: string, to: string) => void;
  readonly onNodeClick: (id: string) => void;
}

const GRAPH_MISSION_ATTEMPT_GRID = { focus: null } as const;

/** Where the player answers: the V × V grid (read missions) or a blank harbour map (draw missions). */
export function GraphMissionAttempt({
  mission,
  harbors,
  configuration,
  attempt,
  selected,
  hint,
  onToggle,
  onNodeClick,
}: AttemptProps) {
  const vertices = mission.vertices;
  const whenReadAttempt = () => {
    const ignoreFocus = () => undefined;
    const toggleCell = (index: number, innerIndex: number) => onToggle(vertices[index], vertices[innerIndex]);
    return (
      <div className={graph.frame()}>
        <div className={graph.frameTitle()}>{configuration.yourGridLabel}</div>
        <RelationSetPairGrid
          labels={vertices}
          onKeys={edgesToKeys(vertices, attempt)}
          cornerLabel={configuration.cornerLabel}
          {...GRAPH_MISSION_ATTEMPT_GRID}
          onFocus={ignoreFocus}
          onToggle={toggleCell}
        />
        <FormulaBox className={graph.setBox()} tex={edgeSetTex(attempt)} />
      </div>
    );
  };
  const otherwiseDrawAttempt = () => (
    <div className={graph.frame()}>
      <div className={graph.frameTitle()}>{configuration.yourDrawingLabel}</div>
      <GraphArrowGraph
        harbors={harbors}
        vertices={vertices}
        edges={attempt}
        selected={selected}
        onNodeClick={onNodeClick}
      />
      <p className={graph.hint()}>{hint}</p>
    </div>
  );
  return match(mission.mode).with("read", whenReadAttempt).otherwise(otherwiseDrawAttempt);
}
