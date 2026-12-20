"use client";

import React, { useMemo, useState } from "react";
import { filter, includes, isEmpty, join, map } from "lodash-es";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphViewsConfig } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { GrfPairList } from "./GrfPairList";
import { type GridCell } from "./RelSetPairGrid";
import { harborName, hasEdge, isolatedOf, toggleVertex } from "./grf-graph-math";
import { fillTex } from "./relset-math";
import { useGrfEdges } from "./use-grf-edges";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { grf } from "./GraphsLabs.styles";
import { MapView, TableView } from "./GrfViewsCard-parts";

interface GrfViewsCardProps {
  readonly config: GraphViewsConfig;
  readonly harbors: GraphHarbor[];
  readonly draw: GraphDrawCopy;
}

/** Lab 1: one graph ⟨V, E⟩ shown three ways at once; editing any face updates the other two. */
export function GrfViewsCard({ config, harbors, draw }: GrfViewsCardProps) {
  const mapHarbors = useMemo(() => filter(harbors, ({ id }) => includes(config.harbors, id)), [harbors, config.harbors]);
  const order = useMemo(() => map(mapHarbors, "id"), [mapHarbors]);
  const [vertices, setVertices] = useState<string[]>(config.startVertices);
  const { edges, selected, clickNode, toggle, replace } = useGrfEdges(order, config.startEdges);
  const [focus, setFocus] = useState<GraphEdge | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);

  const isolated = isolatedOf(vertices, edges);

  const readout = focus
    ? fillTex(hasEdge(edges, focus.from, focus.to) ? config.inTemplate : config.outTemplate, { x: focus.from, y: focus.to })
    : null;

  const flipHarbor = (v: string) => {
    const next = toggleVertex(order, vertices, edges, v);
    setBlocked(next === null ? v : null);
    if (next !== null) setVertices(next);
  };
  const tapNode = (v: string) => {
    if (includes(vertices, v)) clickNode(v);
  };
  const onCell = (cell: GridCell) => setFocus(cell ? { from: vertices[cell.i], to: vertices[cell.j] } : null);

  const harborButtons = map(mapHarbors, ({ id, name }) => {
    const flipThisHarbor = () => flipHarbor(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={flipThisHarbor} className={grf.harborToggle({ on: includes(vertices, id) })}>
        {id} · {name}
      </button>
    );
  });
  const clearEdges = () => replace([]);
  const blockedNote =
    blocked !== null ? (
      <RichLine className={grf.warn()} text={fillTex(config.blockedTemplate, { v: harborName(harbors, blocked) })} />
    ) : null;
  const isolatedText = fillTex(config.isolatedTemplate, { list: join(isolated, ", ") });
  const isolatedNote = !isEmpty(isolated) ? <RichLine className={grf.gold()} text={isolatedText} /> : null;

  const isFocusDrawn = focus !== null && hasEdge(edges, focus.from, focus.to);
  const focusTone = isFocusDrawn ? "member" : "outsider";
  const readoutClassName = grf.readout({ tone: readout === null ? "idle" : focusTone });
  const readoutBody = readout === null ? <RichMathText text={config.focusPrompt} /> : <MathTex tex={readout} />;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={grf.row()} label={config.harborsLabel}>
        {harborButtons}
        <button type={BUTTON_TYPE} onClick={clearEdges} className={LAB_BUTTONS.outlined}>
          {draw.clearLabel}
        </button>
      </LabelledRow>
      {blockedNote}
      {isolatedNote}

      <div className={grf.views()}>
        <GrfPairList config={config} vertices={vertices} edges={edges} focus={focus} onFocus={setFocus} onToggle={toggle} />
        <TableView focus={focus} vertices={vertices} toggle={toggle} config={config} edges={edges} onCell={onCell} />
        <MapView
          selected={selected}
          draw={draw}
          harbors={harbors}
          config={config}
          mapHarbors={mapHarbors}
          vertices={vertices}
          edges={edges}
          focus={focus}
          tapNode={tapNode}
          setFocus={setFocus}
        />
      </div>

      <div className={readoutClassName}>{readoutBody}</div>
      <RichLine className={grf.note()} text={config.syncNote} />
    </LabCard>
  );
}
