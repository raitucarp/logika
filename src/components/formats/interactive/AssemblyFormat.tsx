"use client";

import React, { useState } from "react";
import { xor } from "lodash-es";
import { GiWrench } from "react-icons/gi";
import type { AssemblyStageVariant, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { Assembly3DStage } from "@/components/Assembly3DStage";
import { AlmanacProgress } from "@/components/ui/primitives";
import { container, heading, pill, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { AssemblyStepCard, PartCard } from "./AssemblyParts";
import { assembly as s } from "./AssemblyFormat.styles";

const ui = formatsUi.assembly;
const DEFAULT_STAGE_VARIANT: AssemblyStageVariant = "spice-tray";
const KICKER_CLASS_NAME = cn(pill({ tone: "solid", mono: true, weight: "bold" }), "gap-1.5");
const TITLE_CLASS_NAME = cn(heading({ level: "format" }), "mt-3 font-black tracking-tight");

export function AssemblyFormat({ topic }: { readonly topic: TopicContent }) {
  const { assembly } = topic;
  const { steps, partsList, serialCode, productName, productSubtitle, difficulty, estimatedMinutes, stageTitle, parts3d } = assembly;
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const toggleStep = (stepNumber: number) => setCheckedSteps((checked) => xor(checked, [stepNumber]));

  const isAllDone = checkedSteps.length === steps.length;
  const progressPercent = Math.round((checkedSteps.length / steps.length) * 100);
  const stageVariant: AssemblyStageVariant = assembly.stageVariant ?? DEFAULT_STAGE_VARIANT;
  const toggleAll = () => setCheckedSteps(isAllDone ? [] : steps.map(({ stepNumber }) => stepNumber));
  const toggleAllLabel = isAllDone ? ui.disassembleAllLabel : ui.assembleAllLabel;
  const partCards = partsList.map((part) => <PartCard key={part.code} part={part} />);
  const stepCards = steps.map((step) => (
    <AssemblyStepCard
      key={step.stepNumber}
      step={step}
      stageVariant={stageVariant}
      isDone={checkedSteps.includes(step.stepNumber)}
      onToggle={toggleStep}
    />
  ));

  return (
    <article className={container({ width: "4xl", pad: "topSm" })}>
      <header className={surface({ padding: "lg", className: "editorial-grid-bg space-y-5" })}>
        <div className={s.headerRow()}>
          <div>
            <span className={KICKER_CLASS_NAME}>
              <GiWrench className="h-3.5 w-3.5" /> {ui.kickerPrefix} · {serialCode}
            </span>
            <h1 className={TITLE_CLASS_NAME}>{productName}</h1>
            <p className={text({ leading: "none", className: "mt-1 sm:text-base" })}>{productSubtitle}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className={surface({ variant: "inset", radius: "xl", className: "px-3.5 py-2 text-right text-xs" })}>
              {ui.difficultyLabel} <strong>{difficulty}</strong> · <strong>{estimatedMinutes} {ui.minutesUnit}</strong>
            </div>
            <button type="button" onClick={toggleAll} className={s.assembleAll()}>
              {toggleAllLabel}
            </button>
          </div>
        </div>

        <Assembly3DStage
          assembledSteps={checkedSteps.length}
          totalSteps={steps.length}
          variant={stageVariant}
          stageTitle={stageTitle}
          parts3d={parts3d}
          checkedSteps={checkedSteps}
          onToggleStep={toggleStep}
        />

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span>{ui.progressHeading}</span>
            <span>
              {checkedSteps.length}/{steps.length} {ui.progressUnit} ({progressPercent}%)
            </span>
          </div>
          <AlmanacProgress value={progressPercent} tone="secondary" />
        </div>
      </header>

      <section className={surface({ padding: "lg", className: "mt-8" })}>
        <h2 className="mb-4 font-display text-xl font-bold">{ui.partsHeading}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{partCards}</div>
      </section>

      <section className="mt-8 space-y-4">{stepCards}</section>
    </article>
  );
}
