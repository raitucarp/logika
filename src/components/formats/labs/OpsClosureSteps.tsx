"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
import type { OpsClosureConfig } from "@/data/schema/operations-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import type { PowerStep } from "./ops-closure-math";
import { fillTemplate, pairKey, pairsTex, type Route } from "./ops-relation-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ops } from "./OperationsLabs.styles";

interface OpsClosureStepsProps {
  readonly config: OpsClosureConfig;
  /** Letter of the relation being closed up. */
  readonly name: string;
  readonly steps: PowerStep[];
  readonly stopped: PowerStep | undefined;
  readonly broken: Route | null;
}

const toneOf = ({ fresh }: PowerStep, isLast: boolean) => {
  const growingTone = isLast ? "latest" : "grew";
  return isEmpty(fresh) ? "still" : growingTone;
};

/** The powers R¹, R², … revealed so far, the pairs each one adds, and whether the union is transitive yet. */
export function OpsClosureSteps({ config, name, steps, stopped, broken }: OpsClosureStepsProps) {
  const stepRows = map(steps, (step, i) => {
    const freshChips = isEmpty(step.fresh) ? (
      <span className={ops.freshChip({ tone: "none" })}>{config.noneLabel}</span>
    ) : (
      map(step.fresh, (p) => (
        <span key={pairKey(p)} className={ops.freshChip()}>⟨{p[0]}, {p[1]}⟩</span>
      ))
    );
    return (
      <div key={step.n} className={ops.step({ tone: toneOf(step, i === steps.length - 1) })}>
        <span className={ops.stepPower()}><MathTex tex={`${name}^{${step.n}} = ${pairsTex(step.power)}`} /></span>
        <span className={ops.chips()}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.freshLabel}</span>
          {freshChips}
        </span>
      </div>
    );
  });
  const growthText = stopped ? fillTemplate(config.stopNote, { n: String(stopped.n) }) : config.growingNote;
  const transitiveClassName = prop.detail({ tone: broken ? "breaks" : "holds" });
  const transitiveText = broken ? fillTemplate(config.transitiveNo, { x: broken.x, y: broken.y, z: broken.z }) : config.transitiveYes;
  return (
    <div className={prop.panel()}>
      <span className={lab.label()}>{config.stepsLabel}</span>
      <div className={ops.steps()}>
        {stepRows}
      </div>
      <p className={prop.note()}>
        <RichMathText text={growthText} />
      </p>
      <div className={transitiveClassName}>
        <div className={prop.detailTitle()}>{config.transitiveLabel}</div>
        <p>
          <RichMathText text={transitiveText} />
        </p>
      </div>
    </div>
  );
}
