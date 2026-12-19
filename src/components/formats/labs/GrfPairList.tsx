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
  readonly config: GraphViewsConfig;
  readonly vertices: string[];
  readonly edges: GraphEdge[];
  readonly focus: GraphEdge | null;
  readonly onFocus: (edge: GraphEdge | null) => void;
  readonly onToggle: (from: string, to: string) => void;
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

  const picker = (value: string, set: (v: string) => void, label: string) => {
    const chooseEnd = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => set(target.value);
    const vertexOptions = map(vertices, (v) => (
      <option key={v} value={v}>{v}</option>
    ));
    return (
      <select aria-label={label} value={value} onChange={chooseEnd} className={grf.select()}>
        {vertexOptions}
      </select>
    );
  };

  const clearFocus = () => onFocus(null);
  const emptyNote = isEmpty(edges) ? <span className={lab.label({ size: "xs" })}>{config.emptyPairs}</span> : null;
  const pairChips = map(edges, (e) => {
    const hoverPair = () => onFocus(e);
    const focusPair = () => onFocus(e);
    const removePair = () => onToggle(e.from, e.to);
    return (
      <button
        key={edgeKey(e)}
        type="button"
        title={config.removeLabel}
        onMouseEnter={hoverPair}
        onFocus={focusPair}
        onClick={removePair}
        className={grf.chip({ lit: focus !== null && sameEdge(focus, e) })}
      >
        <MathTex tex={pairTex(e)} />
        <X className={grf.chipX()} />
      </button>
    );
  });
  return (
    <div className={grf.frame()}>
      <div className={grf.frameTitle()}>{config.pairsLabel}</div>
      <div className={grf.setBox()}><MathTex tex={vertexSetTex(vertices)} /></div>
      <div className={grf.chips()} onMouseLeave={clearFocus}>
        <MathTex tex="E = \{" />
        {emptyNote}
        {pairChips}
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
