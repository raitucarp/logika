"use client";

import React from "react";
import { find, includes, isEmpty, map, size } from "lodash-es";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphMissionsConfig, GraphMission } from "@/data/schema/graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { GrfMissionGiven, GrfMissionAttempt } from "./GrfMissionPanels";
import { diffEdges, harborName } from "./grf-graph-math";
import { fillTex } from "./relset-math";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { grf } from "./GraphsLabs.styles";

const GRF_MISSION_CARD_SOLVED_BADGE = { className: lab.badge({ tone: "solid", className: "mr-2" }) } as const;

interface MissionFeedbackProps {
  readonly config: GraphMissionsConfig;
  readonly mission: GraphMission;
  readonly attempt: GraphEdge[];
  readonly solvedIds: string[];
}

/** What is missing or too much, once the answer is checked. */
export function MissionFeedback({ config, mission, attempt, solvedIds }: MissionFeedbackProps) {
  const isSolved = includes(solvedIds, mission.id);
  const diff = diffEdges(mission.edges, attempt);
  const missingNote = !isEmpty(diff.missing) ? (
    <p className={grf.feedback()}>{fillTex(config.missingTemplate, { n: String(size(diff.missing)) })}</p>
  ) : null;
  const extraNote = !isEmpty(diff.extra) ? (
    <p className={grf.feedback()}>{fillTex(config.extraTemplate, { n: String(size(diff.extra)) })}</p>
  ) : null;
  return isSolved ? (
    <div className={grf.success()}>
      <span {...GRF_MISSION_CARD_SOLVED_BADGE}>{config.solvedBadge}</span>
      <RichMathText text={mission.successNote} />
    </div>
  ) : (
    !isEmpty(attempt) && (
      <div className={LAB_STACKS.closest}>
        {missingNote}
        {extraNote}
      </div>
    )
  );
}

interface MissionViewsProps {
  readonly mission: GraphMission;
  readonly harbors: GraphHarbor[];
  readonly selected: string | null;
  readonly draw: GraphDrawCopy;
  readonly config: GraphMissionsConfig;
  readonly attempt: GraphEdge[];
  readonly toggle: (from: string, to: string) => void;
  readonly clickNode: (id: string) => void;
}

/** The view that is given beside the one to fill in. */
export function MissionViews({ mission, harbors, selected, draw, config, attempt, toggle, clickNode }: MissionViewsProps) {
  const missionHarbors = map(mission.vertices, (id) => find(harbors, { id }) ?? { id, name: id });
  const drawHint = selected ? fillTex(draw.selectedTemplate, { v: harborName(harbors, selected) }) : draw.pickHint;
  return (
    <div className={grf.pair()}>
      <GrfMissionGiven mission={mission} harbors={missionHarbors} config={config} />
      <GrfMissionAttempt
        mission={mission}
        harbors={missionHarbors}
        config={config}
        attempt={attempt}
        selected={selected}
        onToggle={toggle}
        onNodeClick={clickNode}
        hint={drawHint}
      />
    </div>
  );
}
