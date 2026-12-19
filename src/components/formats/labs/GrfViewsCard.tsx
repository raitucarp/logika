"use client";

import React, { useMemo, useState } from "react";
import { filter, includes, indexOf, isEmpty, join, map } from "lodash-es";
import type { GraphDrawCopy, GraphEdge, GraphHarbor, GraphViewsConfig } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { GrfArrowGraph } from "./GrfArrowGraph";
import { GrfPairList } from "./GrfPairList";
import { RelSetPairGrid, type GridCell } from "./RelSetPairGrid";
import { edgesToKeys, harborName, hasEdge, isolatedOf, toggleVertex } from "./grf-graph-math";
import { fillTex } from "./relset-math";
import { useGrfEdges } from "./use-grf-edges";
import { lab } from "./lab.styles";
import { grf } from "./GraphsLabs.styles";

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
  const gridFocus: GridCell = focus && includes(vertices, focus.from) && includes(vertices, focus.to)
    ? { i: indexOf(vertices, focus.from), j: indexOf(vertices, focus.to) }
    : null;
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
      <button key={id} type="button" onClick={flipThisHarbor} className={grf.harborToggle({ on: includes(vertices, id) })}>
        {id} · {name}
      </button>
    );
  });
  const clearEdges = () => replace([]);
  const blockedNote = blocked !== null ? <p className={grf.warn()}><RichMathText text={fillTex(config.blockedTemplate, { v: harborName(harbors, blocked) })} /></p> : null;
  const isolatedNote = !isEmpty(isolated) ? <p className={grf.gold()}><RichMathText text={fillTex(config.isolatedTemplate, { list: join(isolated, ", ") })} /></p> : null;
  const toggleCell = (i: number, j: number) => toggle(vertices[i], vertices[j]);
  const drawHint = selected ? fillTex(draw.selectedTemplate, { v: harborName(harbors, selected) }) : draw.pickHint;
  const isFocusDrawn = focus !== null && hasEdge(edges, focus.from, focus.to);
  const focusTone = isFocusDrawn ? "member" : "outsider";
  const readoutClassName = grf.readout({ tone: readout === null ? "idle" : focusTone });
  const readoutBody = readout === null ? <RichMathText text={config.focusPrompt} /> : <MathTex tex={readout} />;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={grf.row()}>
        <span className={lab.label()}>{config.harborsLabel}</span>
        {harborButtons}
        <button type="button" onClick={clearEdges} className={lab.toggle({ shape: "pill", outlined: true })}>
          {draw.clearLabel}
        </button>
      </div>
      {blockedNote}
      {isolatedNote}

      <div className={grf.views()}>
        <GrfPairList config={config} vertices={vertices} edges={edges} focus={focus} onFocus={setFocus} onToggle={toggle} />
        <div className={grf.frame()}>
          <div className={grf.frameTitle()}>{config.gridLabel}</div>
          <RelSetPairGrid
            labels={vertices}
            onKeys={edgesToKeys(vertices, edges)}
            cornerLabel={config.cornerLabel}
            focus={gridFocus}
            onFocus={onCell}
            onToggle={toggleCell}
          />
        </div>
        <div className={grf.frame()}>
          <div className={grf.frameTitle()}>{config.drawingLabel}</div>
          <GrfArrowGraph
            harbors={mapHarbors}
            vertices={vertices}
            edges={edges}
            selected={selected}
            focus={focus}
            outsideTag={draw.outsideTag}
            onNodeClick={tapNode}
            onEdgeHover={setFocus}
          />
          <p className={grf.hint()}>
            {drawHint}
          </p>
        </div>
      </div>

      <div className={readoutClassName}>
        {readoutBody}
      </div>
      <p className={grf.note()}><RichMathText text={config.syncNote} /></p>
    </section>
  );
}
