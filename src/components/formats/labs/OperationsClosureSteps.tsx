"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
import type { OperationsClosureConfiguration } from "@/data/schema/operations-lab";
import { MathTex } from "@/components/MathTex";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import type { PowerStep } from "./operations-closure-math";
import { fillTemplate, pairKey, pairsTex, type Route } from "./operations-relation-math";
import { LAB_LOOKS } from "./lab-looks";
import { prop } from "./PropertiesLabs.styles";
import { operations } from "./OperationsLabs.styles";
import type { PropertiesArrow } from "@/data/schema/properties-lab";

interface OperationsClosureStepsProps {
  readonly configuration: OperationsClosureConfiguration;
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

const OPERATIONS_CLOSURE_STEPS_NONE_CHIP = { className: operations.freshChip({ tone: "none" }) } as const;

const renderArrow = (arrow: PropertiesArrow) => (
  <span key={pairKey(arrow)} className={operations.freshChip()}>
    ⟨{arrow[0]}, {arrow[1]}⟩
  </span>
);

/** The powers R¹, R², … revealed so far, the pairs each one adds, and whether the union is transitive yet. */
export function OperationsClosureSteps({ configuration, name, steps, stopped, broken }: OperationsClosureStepsProps) {
  const renderStepRow = (step: PowerStep, index: number) => {
    const freshChips = isEmpty(step.fresh) ? (
      <span {...OPERATIONS_CLOSURE_STEPS_NONE_CHIP}>{configuration.noneLabel}</span>
    ) : (
      map(step.fresh, renderArrow)
    );
    const stepBoxClassName = operations.step({ tone: toneOf(step, index === steps.length - 1) });
    const powerTex = `${name}^{${step.exponent}} = ${pairsTex(step.power)}`;
    return (
      <div key={step.exponent} className={stepBoxClassName}>
        <span className={operations.stepPower()}>
          <MathTex tex={powerTex} />
        </span>
        <span className={operations.chips()}>
          <span className={LAB_LOOKS.smallCapsLabel}>{configuration.freshLabel}</span>
          {freshChips}
        </span>
      </div>
    );
  };
  const stepRows = map(steps, renderStepRow);
  const growthText = stopped
    ? fillTemplate(configuration.stopNote, { n: String(stopped.exponent) })
    : configuration.growingNote;
  const transitiveClassName = prop.detail({ tone: broken ? "breaks" : "holds" });
  const transitiveText = broken
    ? fillTemplate(configuration.transitiveNo, { x: broken.x, y: broken.y, z: broken.z })
    : configuration.transitiveYes;
  return (
    <LabelledRow className={prop.panel()} label={configuration.stepsLabel}>
      <div className={operations.steps()}>{stepRows}</div>
      <RichLine className={prop.note()} text={growthText} />
      <div className={transitiveClassName}>
        <div className={prop.detailTitle()}>{configuration.transitiveLabel}</div>
        <RichLine text={transitiveText} />
      </div>
    </LabelledRow>
  );
}
