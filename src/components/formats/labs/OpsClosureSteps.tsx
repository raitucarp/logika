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
  config: OpsClosureConfig;
  /** Letter of the relation being closed up. */
  name: string;
  steps: PowerStep[];
  stopped: PowerStep | undefined;
  broken: Route | null;
}

const toneOf = (step: PowerStep, isLast: boolean) => (isEmpty(step.fresh) ? "still" : isLast ? "latest" : "grew");

/** The powers R¹, R², … revealed so far, the pairs each one adds, and whether the union is transitive yet. */
export function OpsClosureSteps({ config, name, steps, stopped, broken }: OpsClosureStepsProps) {
  return (
    <div className={prop.panel()}>
      <span className={lab.label()}>{config.stepsLabel}</span>
      <div className={ops.steps()}>
        {map(steps, (step, i) => (
          <div key={step.n} className={ops.step({ tone: toneOf(step, i === steps.length - 1) })}>
            <span className={ops.stepPower()}><MathTex tex={`${name}^{${step.n}} = ${pairsTex(step.power)}`} /></span>
            <span className={ops.chips()}>
              <span className={lab.label({ size: "xs", caps: true })}>{config.freshLabel}</span>
              {isEmpty(step.fresh) ? (
                <span className={ops.freshChip({ tone: "none" })}>{config.noneLabel}</span>
              ) : (
                map(step.fresh, (p) => (
                  <span key={pairKey(p)} className={ops.freshChip()}>⟨{p[0]}, {p[1]}⟩</span>
                ))
              )}
            </span>
          </div>
        ))}
      </div>
      <p className={prop.note()}>
        <RichMathText text={stopped ? fillTemplate(config.stopNote, { n: String(stopped.n) }) : config.growingNote} />
      </p>
      <div className={prop.detail({ tone: broken ? "breaks" : "holds" })}>
        <div className={prop.detailTitle()}>{config.transitiveLabel}</div>
        <p>
          <RichMathText text={broken ? fillTemplate(config.transitiveNo, { x: broken.x, y: broken.y, z: broken.z }) : config.transitiveYes} />
        </p>
      </div>
    </div>
  );
}
