"use client";

import React, { useState } from "react";
import { PiCheckCircleBold } from "react-icons/pi";
import { filter, find, includes, map, size } from "lodash-es";
import type {
  GraphDrawCopy,
  GraphEdge,
  GraphHarbor,
  GraphMissionsConfiguration,
  GraphMission,
} from "@/data/schema/graphs-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { sameEdges, toggleEdge } from "./graph-graph-math";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { graph } from "./GraphsLabs.styles";
import { MissionFeedback, MissionViews } from "./GraphMissionCard-parts";

interface GraphMissionCardProps {
  readonly configuration: GraphMissionsConfiguration;
  readonly harbors: GraphHarbor[];
  readonly draw: GraphDrawCopy;
}

/** Lab 2: read E off an old harbour map, or draw the map of a given E (the ≤ exercise included). */
export function GraphMissionCard({ configuration, harbors, draw }: GraphMissionCardProps) {
  const [missionId, setMissionId] = useState(configuration.missions[0]?.id ?? "");
  const [attempts, setAttempts] = useState<Record<string, GraphEdge[]>>({});
  const [selected, setSelected] = useState<string | null>(null);

  const mission = find(configuration.missions, { id: missionId }) ?? configuration.missions[0];
  const attempt = attempts[mission.id] ?? [];
  const isSolvedMission = ({ edges, id }: GraphMission) => sameEdges(edges, attempts[id] ?? []);

  const solvedIds = map(filter(configuration.missions, isSolvedMission), "id");

  const save = (next: GraphEdge[]) => {
    const updateAttempts = (previous: Record<string, GraphEdge[]>) => ({ ...previous, [mission.id]: next });
    return setAttempts(updateAttempts);
  };
  const toggle = (from: string, to: string) => save(toggleEdge(mission.vertices, attempt, from, to));
  const clickNode = (id: string) => {
    if (selected === null) return setSelected(id);
    toggle(selected, id);
    setSelected(null);
  };
  const pick = (id: string) => {
    setMissionId(id);
    setSelected(null);
  };
  const renderMissionButton = ({ id, label }: GraphMission) => {
    const pickMission = () => pick(id);
    const solvedMark = includes(solvedIds, id) ? <PiCheckCircleBold className={LAB_LOOKS.leadingIcon} /> : null;
    const missionButtonClassName = lab.toggle({ active: id === mission.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickMission} className={missionButtonClassName}>
        {solvedMark}
        {label}
      </button>
    );
  };

  const missionButtons = map(configuration.missions, renderMissionButton);
  const clearEdges = () => save([]);

  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading
          tone={LAB_TONES.gold}
          eyebrow={configuration.eyebrow}
          title={configuration.title}
          hint={configuration.hint}
        />
        <span className={LAB_BADGES.solid}>
          {configuration.progressPrefix} {size(solvedIds)}/{size(configuration.missions)}
        </span>
      </div>

      <div className={graph.row()}>
        {missionButtons}
        <button type={BUTTON_TYPE} onClick={clearEdges} className={LAB_BUTTONS.outlined}>
          {configuration.resetLabel}
        </button>
      </div>
      <RichLine className={graph.brief()} text={mission.brief} />

      <MissionViews
        mission={mission}
        harbors={harbors}
        selected={selected}
        draw={draw}
        configuration={configuration}
        attempt={attempt}
        toggle={toggle}
        clickNode={clickNode}
      />

      <MissionFeedback configuration={configuration} mission={mission} attempt={attempt} solvedIds={solvedIds} />
    </section>
  );
}
