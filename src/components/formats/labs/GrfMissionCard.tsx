"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { filter, find, includes, map, size } from "lodash-es";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphMissionsConfig } from "@/data/schema/graphs-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { sameEdges, toggleEdge } from "./grf-graph-math";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { grf } from "./GraphsLabs.styles";
import { MissionFeedback, MissionViews } from "./GrfMissionCard-parts";

interface GrfMissionCardProps {
  readonly config: GraphMissionsConfig;
  readonly harbors: GraphHarbor[];
  readonly draw: GraphDrawCopy;
}

/** Lab 2: read E off an old harbour map, or draw the map of a given E (the ≤ exercise included). */
export function GrfMissionCard({ config, harbors, draw }: GrfMissionCardProps) {
  const [missionId, setMissionId] = useState(config.missions[0]?.id ?? "");
  const [attempts, setAttempts] = useState<Record<string, GraphEdge[]>>({});
  const [selected, setSelected] = useState<string | null>(null);

  const mission = find(config.missions, { id: missionId }) ?? config.missions[0];
  const attempt = attempts[mission.id] ?? [];

  const solvedIds = map(
    filter(config.missions, ({ edges, id }) => sameEdges(edges, attempts[id] ?? [])),
    "id",
  );

  const save = (next: GraphEdge[]) => setAttempts((prev) => ({ ...prev, [mission.id]: next }));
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

  const missionButtons = map(config.missions, ({ id, label }) => {
    const pickMission = () => pick(id);
    const solvedMark = includes(solvedIds, id) ? <CheckCircle2 className={LAB_LOOKS.leadingIcon} /> : null;
    const missionButtonClassName = lab.toggle({ active: id === mission.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickMission} className={missionButtonClassName}>
        {solvedMark}
        {label}
      </button>
    );
  });
  const clearEdges = () => save([]);

  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.gold} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        <span className={LAB_BADGES.solid}>
          {config.progressPrefix} {size(solvedIds)}/{size(config.missions)}
        </span>
      </div>

      <div className={grf.row()}>
        {missionButtons}
        <button type={BUTTON_TYPE} onClick={clearEdges} className={LAB_BUTTONS.outlined}>
          {config.resetLabel}
        </button>
      </div>
      <RichLine className={grf.brief()} text={mission.brief} />

      <MissionViews
        mission={mission}
        harbors={harbors}
        selected={selected}
        draw={draw}
        config={config}
        attempt={attempt}
        toggle={toggle}
        clickNode={clickNode}
      />

      <MissionFeedback config={config} mission={mission} attempt={attempt} solvedIds={solvedIds} />
    </section>
  );
}
