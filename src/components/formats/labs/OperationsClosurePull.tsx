"use client";

import React from "react";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import type { OperationsClosureConfiguration } from "@/data/schema/operations-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import type { PullVerdict } from "./operations-closure-math";
import { fillTemplate, hasPair, pairKey, samePair, type Pair } from "./operations-relation-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { operations } from "./OperationsLabs.styles";
import type { PropertiesArrow } from "@/data/schema/properties-lab";
import type { Route } from "./operations-relation-math";

interface WhenOwnInput {
  pair: PropertiesArrow;
}

interface WhenBreaksInput {
  chain: Route;
}

interface OperationsClosurePullProps {
  readonly configuration: OperationsClosureConfiguration;
  readonly relation: Pair[];
  readonly closure: Pair[];
  readonly pulled: Pair | null;
  readonly verdict: PullVerdict | null;
  readonly isStar: boolean;
  readonly onPull: (pair: Pair | null) => void;
  readonly onStar: () => void;
}

const verdictText = (
  { pullOwnNote, pullBreakNote, smallestNote }: OperationsClosureConfiguration,
  verdict: PullVerdict
) => {
  const whenOwn = ({ pair }: WhenOwnInput) => fillTemplate(pullOwnNote, { x: pair[0], y: pair[1] });
  const whenBreaks = ({ chain }: WhenBreaksInput) =>
    fillTemplate(pullBreakNote, { x: chain.x, y: chain.y, z: chain.z });
  return match(verdict)
    .with({ kind: "own" }, whenOwn)
    .with({ kind: "breaks" }, whenBreaks)
    .with({ kind: "none" }, constant(smallestNote))
    .exhaustive();
};

const OPERATIONS_CLOSURE_PULL_PROMPT_DETAIL = { className: prop.detail({ tone: "idle" }) } as const;

/** Once R⁺ stops growing: pull one thread to see why none can go, and add the loops for R*. */
export function OperationsClosurePull({
  configuration,
  relation,
  closure,
  pulled,
  verdict,
  isStar,
  onPull,
  onStar,
}: OperationsClosurePullProps) {
  const stateOf = (arrow: Pair) => {
    if (pulled && samePair(pulled, arrow)) return "pulled" as const;
    return hasPair(relation, arrow[0], arrow[1]) ? ("own" as const) : ("idle" as const);
  };
  const renderArrow = (arrow: PropertiesArrow) => {
    const pullPair = () => onPull(pulled && samePair(pulled, arrow) ? null : arrow);
    return (
      <button
        key={pairKey(arrow)}
        type={BUTTON_TYPE}
        onClick={pullPair}
        className={operations.pullChip({ state: stateOf(arrow) })}
      >
        ⟨{arrow[0]}, {arrow[1]}⟩
      </button>
    );
  };
  const pullChips = map(closure, renderArrow);
  const verdictClassName = prop.detail({ tone: verdict?.kind === "breaks" ? "breaks" : "holds" });
  const verdictNote = verdict ? (
    <RichLine className={verdictClassName} text={verdictText(configuration, verdict)} />
  ) : (
    <RichLine className={OPERATIONS_CLOSURE_PULL_PROMPT_DETAIL.className} text={configuration.pullPrompt} />
  );
  const starNote = isStar ? <RichLine className={prop.note()} text={configuration.starNote} /> : null;
  const starButtonClassName = lab.toggle({ active: isStar, shape: "pill" });
  return (
    <LabelledRow className={prop.panel()} label={configuration.pullLabel}>
      <div className={operations.chips()}>{pullChips}</div>
      {verdictNote}
      <RichLine className={prop.note()} text={configuration.smallestNote} />
      <div className={prop.row()}>
        <button type={BUTTON_TYPE} onClick={onStar} className={starButtonClassName}>
          <RichMathText text={configuration.starLabel} />
        </button>
      </div>
      {starNote}
    </LabelledRow>
  );
}
