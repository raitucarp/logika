"use client";

import React, { useState } from "react";
import { map, xor } from "lodash-es";
import type { AssemblyStageVariant, TopicAssembly, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { Assembly3DStage } from "@/components/Assembly3DStage";
import { container, heading, surface } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { AssemblyHeader, AssemblyProgress } from "./AssemblyHeader";
import { AssemblyStepCard, PartCard } from "./AssemblyParts";
import type { AssemblyStep } from "@/data/schema/format-items";

interface Part {
  code: string;
  name: string;
  quantity: string;
  conceptMatch: string;
}

const { partsHeading } = formatsUi.assembly;
const DEFAULT_STAGE_VARIANT: AssemblyStageVariant = "spice-tray";
const CLASS_NAMES = {
  root: container({ width: "4xl", pad: "topSm" }),
  header: surface({ padding: "lg", className: "editorial-grid-bg space-y-5" }),
  parts: surface({ padding: "lg", className: "mt-8" }),
  partsTitle: heading({ level: "xl", className: "mb-4" }),
  partsGrid: "grid grid-cols-1 gap-3 sm:grid-cols-2",
  steps: "mt-8 space-y-4",
} as const;

const renderPartCard = (part: Part) => <PartCard key={part.code} part={part} />;

/** Everything the model is made of. */
function PartsList({ partsList }: Pick<TopicAssembly, "partsList">) {
  const partCards = partsList.map(renderPartCard);
  return (
    <section className={CLASS_NAMES.parts}>
      <h2 className={CLASS_NAMES.partsTitle}>{partsHeading}</h2>
      <div className={CLASS_NAMES.partsGrid}>{partCards}</div>
    </section>
  );
}

interface AssemblyFormatProps {
  readonly topic: TopicFor<"assembly">;
}

interface AssemblyBuildProps {
  readonly assembly: TopicAssembly;
}

/** The topic as a model to build: a 3D stage, its parts, and steps to tick off one by one. */
export function AssemblyFormat({ topic: { assembly } }: AssemblyFormatProps) {
  if (!assembly) return null;
  return <AssemblyBuild assembly={assembly} />;
}

function AssemblyBuild({ assembly }: AssemblyBuildProps) {
  const { steps, partsList, stageTitle, parts3d, stageVariant = DEFAULT_STAGE_VARIANT } = assembly;
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const doneCount = checkedSteps.length;
  const stepCount = steps.length;
  const isAllDone = doneCount === stepCount;

  const toggleStep = (stepNumber: number) => {
    const nextSteps = xor(checkedSteps, [stepNumber]);
    const { length: nextCount } = nextSteps;
    const stepAction = nextCount > doneCount ? "step_done" : "step_undo";
    trackActivity(stepAction, { step_number: stepNumber, done_count: nextCount, step_count: stepCount });
    if (nextCount === stepCount) trackActivity("finish", { step_count: stepCount });
    setCheckedSteps(nextSteps);
  };
  const toggleAll = () => {
    trackActivity(isAllDone ? "take_apart" : "assemble_all", { step_count: stepCount });
    setCheckedSteps(isAllDone ? [] : map(steps, "stepNumber"));
  };
  const renderStepCard = (step: AssemblyStep) => {
    const { stepNumber } = step;
    const isDone = checkedSteps.includes(stepNumber);
    return (
      <AssemblyStepCard
        key={stepNumber}
        step={step}
        stageVariant={stageVariant}
        isDone={isDone}
        onToggle={toggleStep}
      />
    );
  };
  const stepCards = steps.map(renderStepCard);

  return (
    <article className={CLASS_NAMES.root}>
      <header className={CLASS_NAMES.header}>
        <AssemblyHeader assembly={assembly} isAllDone={isAllDone} onToggleAll={toggleAll} />
        <Assembly3DStage
          assembledSteps={doneCount}
          totalSteps={stepCount}
          variant={stageVariant}
          stageTitle={stageTitle}
          parts3d={parts3d}
          checkedSteps={checkedSteps}
          onToggleStep={toggleStep}
        />
        <AssemblyProgress doneCount={doneCount} stepCount={stepCount} />
      </header>

      <PartsList partsList={partsList} />
      <section className={CLASS_NAMES.steps}>{stepCards}</section>
    </article>
  );
}
