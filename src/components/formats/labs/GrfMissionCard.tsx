"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { filter, find, includes, isEmpty, map, size } from "lodash-es";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphMissionsConfig } from "@/data/schema/graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { GrfMissionGiven, GrfMissionAttempt } from "./GrfMissionPanels";
import { diffEdges, harborName, sameEdges, toggleEdge } from "./grf-graph-math";
import { fillTex } from "./relset-math";
import { lab } from "./lab.styles";
import { grf } from "./GraphsLabs.styles";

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
  const missionHarbors = map(mission.vertices, (id) => find(harbors, { id }) ?? { id, name: id });
  const solvedIds = map(filter(config.missions, ({ edges, id }) => sameEdges(edges, attempts[id] ?? [])), "id");
  const isSolved = includes(solvedIds, mission.id);
  const diff = diffEdges(mission.edges, attempt);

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
    const solvedMark = includes(solvedIds, id) ? <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" /> : null;
    return (
      <button key={id} type="button" onClick={pickMission} className={lab.toggle({ active: id === mission.id, shape: "pill" })}>
        {solvedMark}
        {label}
      </button>
    );
  });
  const clearEdges = () => save([]);
  const drawHint = selected ? fillTex(draw.selectedTemplate, { v: harborName(harbors, selected) }) : draw.pickHint;
  const missingNote = !isEmpty(diff.missing) ? <p className={grf.feedback()}>{fillTex(config.missingTemplate, { n: String(size(diff.missing)) })}</p> : null;
  const extraNote = !isEmpty(diff.extra) ? <p className={grf.feedback()}>{fillTex(config.extraTemplate, { n: String(size(diff.extra)) })}</p> : null;
  const missionFeedback = isSolved ? (
    <div className={grf.success()}>
      <span className={lab.badge({ tone: "solid", className: "mr-2" })}>{config.solvedBadge}</span>
      <RichMathText text={mission.successNote} />
    </div>
  ) : (
    !isEmpty(attempt) && (
      <div className="space-y-1">
        {missingNote}
        {extraNote}
      </div>
    )
  );
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        <span className={lab.badge({ tone: "solid" })}>{config.progressPrefix} {size(solvedIds)}/{size(config.missions)}</span>
      </div>

      <div className={grf.row()}>
        {missionButtons}
        <button type="button" onClick={clearEdges} className={lab.toggle({ shape: "pill", outlined: true })}>
          {config.resetLabel}
        </button>
      </div>
      <p className={grf.brief()}><RichMathText text={mission.brief} /></p>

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

      {missionFeedback}
    </section>
  );
}
