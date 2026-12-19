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
  readonly config: OpsClosureConfig;
  readonly rel: Pair[];
  readonly closure: Pair[];
  readonly pulled: Pair | null;
  readonly verdict: PullVerdict | null;
  readonly isStar: boolean;
  readonly onPull: (pair: Pair | null) => void;
  readonly onStar: () => void;
}

const verdictText = ({ pullOwnNote, pullBreakNote, smallestNote }: OpsClosureConfig, v: PullVerdict) =>
  match(v)
    .with({ kind: "own" }, ({ pair }) => fillTemplate(pullOwnNote, { x: pair[0], y: pair[1] }))
    .with({ kind: "breaks" }, ({ chain }) => fillTemplate(pullBreakNote, { x: chain.x, y: chain.y, z: chain.z }))
    .with({ kind: "none" }, () => smallestNote)
    .exhaustive();

/** Once R⁺ stops growing: pull one thread to see why none can go, and add the loops for R*. */
export function OpsClosurePull({ config, rel, closure, pulled, verdict, isStar, onPull, onStar }: OpsClosurePullProps) {
  const stateOf = (p: Pair) => {
    if (pulled && samePair(pulled, p)) return "pulled" as const;
    return hasPair(rel, p[0], p[1]) ? ("own" as const) : ("idle" as const);
  };
  const pullChips = map(closure, (p) => {
    const pullPair = () => onPull(pulled && samePair(pulled, p) ? null : p);
    return (
      <button
        key={pairKey(p)}
        type="button"
        onClick={pullPair}
        className={ops.pullChip({ state: stateOf(p) })}
      >
        ⟨{p[0]}, {p[1]}⟩
      </button>
    );
  });
  const verdictClassName = prop.detail({ tone: verdict?.kind === "breaks" ? "breaks" : "holds" });
  const verdictNote = verdict ? (
    <p className={verdictClassName}>
      <RichMathText text={verdictText(config, verdict)} />
    </p>
  ) : (
    <p className={prop.detail({ tone: "idle" })}><RichMathText text={config.pullPrompt} /></p>
  );
  const starNote = isStar ? <p className={prop.note()}><RichMathText text={config.starNote} /></p> : null;
  return (
    <div className={prop.panel()}>
      <span className={lab.label()}>{config.pullLabel}</span>
      <div className={ops.chips()}>
        {pullChips}
      </div>
      {verdictNote}
      <p className={prop.note()}><RichMathText text={config.smallestNote} /></p>
      <div className={prop.row()}>
        <button type="button" onClick={onStar} className={lab.toggle({ active: isStar, shape: "pill" })}>
          <RichMathText text={config.starLabel} />
        </button>
      </div>
      {starNote}
    </div>
  );
}
