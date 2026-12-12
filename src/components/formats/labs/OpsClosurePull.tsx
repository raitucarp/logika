"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { OpsClosureConfig } from "@/data/schema/operations-lab";
import { RichMathText } from "@/components/RichMathText";
import type { PullVerdict } from "./ops-closure-math";
import { fillTemplate, hasPair, pairKey, samePair, type Pair } from "./ops-relation-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ops } from "./OperationsLabs.styles";

interface OpsClosurePullProps {
  config: OpsClosureConfig;
  rel: Pair[];
  closure: Pair[];
  pulled: Pair | null;
  verdict: PullVerdict | null;
  star: boolean;
  onPull: (pair: Pair | null) => void;
  onStar: () => void;
}

const verdictText = (config: OpsClosureConfig, v: PullVerdict) =>
  match(v)
    .with({ kind: "own" }, ({ pair }) => fillTemplate(config.pullOwnNote, { x: pair[0], y: pair[1] }))
    .with({ kind: "breaks" }, ({ chain }) => fillTemplate(config.pullBreakNote, { x: chain.x, y: chain.y, z: chain.z }))
    .with({ kind: "none" }, () => config.smallestNote)
    .exhaustive();

/** Once R⁺ stops growing: pull one thread to see why none can go, and add the loops for R*. */
export function OpsClosurePull({ config, rel, closure, pulled, verdict, star, onPull, onStar }: OpsClosurePullProps) {
  const stateOf = (p: Pair) => {
    if (pulled && samePair(pulled, p)) return "pulled" as const;
    return hasPair(rel, p[0], p[1]) ? ("own" as const) : ("idle" as const);
  };
  return (
    <div className={prop.panel()}>
      <span className={lab.label()}>{config.pullLabel}</span>
      <div className={ops.chips()}>
        {map(closure, (p) => (
          <button
            key={pairKey(p)}
            type="button"
            onClick={() => onPull(pulled && samePair(pulled, p) ? null : p)}
            className={ops.pullChip({ state: stateOf(p) })}
          >
            ⟨{p[0]}, {p[1]}⟩
          </button>
        ))}
      </div>
      {verdict ? (
        <p className={prop.detail({ tone: verdict.kind === "breaks" ? "breaks" : "holds" })}>
          <RichMathText text={verdictText(config, verdict)} />
        </p>
      ) : (
        <p className={prop.detail({ tone: "idle" })}><RichMathText text={config.pullPrompt} /></p>
      )}
      <p className={prop.note()}><RichMathText text={config.smallestNote} /></p>
      <div className={prop.row()}>
        <button type="button" onClick={onStar} className={lab.toggle({ active: star, shape: "pill" })}>
          <RichMathText text={config.starLabel} />
        </button>
      </div>
      {star && <p className={prop.note()}><RichMathText text={config.starNote} /></p>}
    </div>
  );
}
