"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { head, includes, isEmpty, map } from "lodash-es";
import type { GraphEdge, GraphViewsConfig } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { edgeKey, hasEdge, pairTex, sameEdge, vertexSetTex } from "./grf-graph-math";
import { lab } from "./lab.styles";
import { grf } from "./GraphsLabs.styles";

interface GrfPairListProps {
  config: GraphViewsConfig;
  vertices: string[];
  edges: GraphEdge[];
  focus: GraphEdge | null;
  onFocus: (edge: GraphEdge | null) => void;
  onToggle: (from: string, to: string) => void;
}

/** First face of the graph: V and E written as sets; chips remove a pair, the picker adds one. */
export function GrfPairList({ config, vertices, edges, focus, onFocus, onToggle }: GrfPairListProps) {
  const [fromPick, setFromPick] = useState(head(vertices) ?? "");
  const [toPick, setToPick] = useState(head(vertices) ?? "");
  const from = includes(vertices, fromPick) ? fromPick : head(vertices) ?? "";
  const to = includes(vertices, toPick) ? toPick : head(vertices) ?? "";

  const add = () => {
    if (!from || !to || hasEdge(edges, from, to)) return;
    onToggle(from, to);
  };

  const picker = (value: string, set: (v: string) => void, label: string) => (
    <select aria-label={label} value={value} onChange={(e) => set(e.target.value)} className={grf.select()}>
      {map(vertices, (v) => (
        <option key={v} value={v}>{v}</option>
      ))}
    </select>
  );

  return (
    <div className={grf.frame()}>
      <div className={grf.frameTitle()}>{config.pairsLabel}</div>
      <div className={grf.setBox()}><MathTex tex={vertexSetTex(vertices)} /></div>
      <div className={grf.chips()} onMouseLeave={() => onFocus(null)}>
        <MathTex tex="E = \{" />
        {isEmpty(edges) && <span className={lab.label({ size: "xs" })}>{config.emptyPairs}</span>}
        {map(edges, (e) => (
          <button
            key={edgeKey(e)}
            type="button"
            title={config.removeLabel}
            onMouseEnter={() => onFocus(e)}
            onFocus={() => onFocus(e)}
            onClick={() => onToggle(e.from, e.to)}
            className={grf.chip({ lit: focus !== null && sameEdge(focus, e) })}
          >
            <MathTex tex={pairTex(e)} />
            <X className={grf.chipX()} />
          </button>
        ))}
        <MathTex tex="\}" />
      </div>
      <div className={grf.row()}>
        <span className={lab.label({ size: "xs" })}>{config.fromLabel}</span>
        {picker(from, setFromPick, config.fromLabel)}
        <span className={lab.label({ size: "xs" })}>{config.toLabel}</span>
        {picker(to, setToPick, config.toLabel)}
        <button type="button" onClick={add} className={lab.toggle({ shape: "pill", active: true })}>
          <RichMathText text={config.addLabel} />
        </button>
      </div>
    </div>
  );
}
