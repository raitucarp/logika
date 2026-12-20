"use client";

import React from "react";
import { match } from "ts-pattern";
import type { GraphEdge, GraphHarbor, GraphMission, GraphMissionsConfig } from "@/data/schema/graphs-lab";
import { FormulaBox } from "./FormulaBox";
import { GrfArrowGraph } from "./GrfArrowGraph";
import { RelSetPairGrid } from "./RelSetPairGrid";
import { edgeSetTex, edgesToKeys, vertexSetTex } from "./grf-graph-math";
import { grf } from "./GraphsLabs.styles";

interface GivenProps {
  readonly mission: GraphMission;
  readonly harbors: GraphHarbor[];
  readonly config: GraphMissionsConfig;
}

/** What the mission hands over: the old map (read missions) or the sets V and E (draw missions). */
export function GrfMissionGiven({ mission, harbors, config }: GivenProps) {
  return match(mission.mode)
    .with("read", () => (
      <div className={grf.frame()}>
        <div className={grf.frameTitle()}>{config.givenMapLabel}</div>
        <GrfArrowGraph harbors={harbors} vertices={mission.vertices} edges={mission.edges} />
      </div>
    ))
    .otherwise(() => (
      <div className={grf.frame()}>
        <div className={grf.frameTitle()}>{config.givenSetLabel}</div>
        <FormulaBox className={grf.setBox()} tex={vertexSetTex(mission.vertices)} />
        <FormulaBox className={grf.setBox()} tex={mission.ruleTex ?? edgeSetTex(mission.edges)} />
      </div>
    ));
}

interface AttemptProps extends GivenProps {
  readonly attempt: GraphEdge[];
  readonly selected: string | null;
  readonly hint: string;
  readonly onToggle: (from: string, to: string) => void;
  readonly onNodeClick: (id: string) => void;
}

const GRF_MISSION_ATTEMPT_GRID = { focus: null } as const;

/** Where the player answers: the V × V grid (read missions) or a blank harbour map (draw missions). */
export function GrfMissionAttempt({ mission, harbors, config, attempt, selected, hint, onToggle, onNodeClick }: AttemptProps) {
  const vs = mission.vertices;
  return match(mission.mode)
    .with("read", () => {
      const ignoreFocus = () => undefined;
      const toggleCell = (i: number, j: number) => onToggle(vs[i], vs[j]);
      return (
        <div className={grf.frame()}>
          <div className={grf.frameTitle()}>{config.yourGridLabel}</div>
          <RelSetPairGrid
            labels={vs}
            onKeys={edgesToKeys(vs, attempt)}
            cornerLabel={config.cornerLabel}
            {...GRF_MISSION_ATTEMPT_GRID}
            onFocus={ignoreFocus}
            onToggle={toggleCell}
          />
          <FormulaBox className={grf.setBox()} tex={edgeSetTex(attempt)} />
        </div>
      );
    })
    .otherwise(() => (
      <div className={grf.frame()}>
        <div className={grf.frameTitle()}>{config.yourDrawingLabel}</div>
        <GrfArrowGraph harbors={harbors} vertices={vs} edges={attempt} selected={selected} onNodeClick={onNodeClick} />
        <p className={grf.hint()}>{hint}</p>
      </div>
    ));
}
