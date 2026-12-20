"use client";

import React from "react";
import { find, includes, isEmpty, map, size } from "lodash-es";
import type {
  GraphDrawCopy,
  GraphEdge,
  GraphHarbor,
  GraphMissionsConfiguration,
  GraphMission,
} from "@/data/schema/graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { GraphMissionGiven, GraphMissionAttempt } from "./GraphMissionPanels";
import { differenceEdges, harborName } from "./graph-graph-math";
import { fillTex } from "./relation-set-math";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { graph } from "./GraphsLabs.styles";

const GRAPH_MISSION_CARD_SOLVED_BADGE = { className: lab.badge({ tone: "solid", className: "mr-2" }) } as const;

interface MissionFeedbackProps {
  readonly configuration: GraphMissionsConfiguration;
  readonly mission: GraphMission;
  readonly attempt: GraphEdge[];
  readonly solvedIds: string[];
}

/** What is missing or too much, once the answer is checked. */
export function MissionFeedback({ configuration, mission, attempt, solvedIds }: MissionFeedbackProps) {
  const isSolved = includes(solvedIds, mission.id);
  const difference = differenceEdges(mission.edges, attempt);
  const missingNote = !isEmpty(difference.missing) ? (
    <p className={graph.feedback()}>
      {fillTex(configuration.missingTemplate, { n: String(size(difference.missing)) })}
    </p>
  ) : null;
  const extraNote = !isEmpty(difference.extra) ? (
    <p className={graph.feedback()}>{fillTex(configuration.extraTemplate, { n: String(size(difference.extra)) })}</p>
  ) : null;
  return isSolved ? (
    <div className={graph.success()}>
      <span {...GRAPH_MISSION_CARD_SOLVED_BADGE}>{configuration.solvedBadge}</span>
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
  readonly configuration: GraphMissionsConfiguration;
  readonly attempt: GraphEdge[];
  readonly toggle: (from: string, to: string) => void;
  readonly clickNode: (id: string) => void;
}

/** The view that is given beside the one to fill in. */
export function MissionViews({
  mission,
  harbors,
  selected,
  draw,
  configuration,
  attempt,
  toggle,
  clickNode,
}: MissionViewsProps) {
  const createMissionHarbor = (id: string) => find(harbors, { id }) ?? { id, name: id };
  const missionHarbors = map(mission.vertices, createMissionHarbor);
  const drawHint = selected ? fillTex(draw.selectedTemplate, { v: harborName(harbors, selected) }) : draw.pickHint;
  return (
    <div className={graph.pair()}>
      <GraphMissionGiven mission={mission} harbors={missionHarbors} configuration={configuration} />
      <GraphMissionAttempt
        mission={mission}
        harbors={missionHarbors}
        configuration={configuration}
        attempt={attempt}
        selected={selected}
        onToggle={toggle}
        onNodeClick={clickNode}
        hint={drawHint}
      />
    </div>
  );
}
