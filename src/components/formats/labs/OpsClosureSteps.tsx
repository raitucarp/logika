"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
import type { OpsClosureConfig } from "@/data/schema/operations-lab";
import { MathTex } from "@/components/MathTex";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import type { PowerStep } from "./ops-closure-math";
import { fillTemplate, pairKey, pairsTex, type Route } from "./ops-relation-math";
import { LAB_LOOKS } from "./lab-looks";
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

const OPS_CLOSURE_STEPS_NONE_CHIP = { className: ops.freshChip({ tone: "none" }) } as const;

/** The powers R¹, R², … revealed so far, the pairs each one adds, and whether the union is transitive yet. */
export function OpsClosureSteps({ config, name, steps, stopped, broken }: OpsClosureStepsProps) {
  const stepRows = map(steps, (step, i) => {
    const freshChips = isEmpty(step.fresh) ? (
      <span {...OPS_CLOSURE_STEPS_NONE_CHIP}>{config.noneLabel}</span>
    ) : (
      map(step.fresh, (p) => (
        <span key={pairKey(p)} className={ops.freshChip()}>
          ⟨{p[0]}, {p[1]}⟩
        </span>
      ))
    );
    const stepBoxClassName = ops.step({ tone: toneOf(step, i === steps.length - 1) });
    const powerTex = `${name}^{${step.n}} = ${pairsTex(step.power)}`;
    return (
      <div key={step.n} className={stepBoxClassName}>
        <span className={ops.stepPower()}>
          <MathTex tex={powerTex} />
        </span>
        <span className={ops.chips()}>
          <span className={LAB_LOOKS.smallCapsLabel}>{config.freshLabel}</span>
          {freshChips}
        </span>
      </div>
    );
  });
  const growthText = stopped ? fillTemplate(config.stopNote, { n: String(stopped.n) }) : config.growingNote;
  const transitiveClassName = prop.detail({ tone: broken ? "breaks" : "holds" });
  const transitiveText = broken ? fillTemplate(config.transitiveNo, { x: broken.x, y: broken.y, z: broken.z }) : config.transitiveYes;
  return (
    <LabelledRow className={prop.panel()} label={config.stepsLabel}>
      <div className={ops.steps()}>{stepRows}</div>
      <RichLine className={prop.note()} text={growthText} />
      <div className={transitiveClassName}>
        <div className={prop.detailTitle()}>{config.transitiveLabel}</div>
        <RichLine text={transitiveText} />
      </div>
    </LabelledRow>
  );
}
