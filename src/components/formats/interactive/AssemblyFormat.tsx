"use client";

import React, { useState } from "react";
import { GiWrench } from "react-icons/gi";
import { PiCheckCircleFill, PiCheckSquareFill, PiSquareDuotone } from "react-icons/pi";
import type { AssemblyStageVariant, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { Assembly3DStage } from "@/components/Assembly3DStage";
import { AlmanacProgress } from "@/components/ui/primitives";
import { container, heading, pill, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { AssemblyDiagramSvg } from "./AssemblyDiagramSvg";
import { assembly as s } from "./AssemblyFormat.styles";

const DEFAULT_STAGE_VARIANT: AssemblyStageVariant = "spice-tray";

export function AssemblyFormat({ topic }: { topic: TopicContent }) {
  const { assembly } = topic;
  const ui = formatsUi.assembly;
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const toggleStep = (num: number) =>
    setCheckedSteps((prev) => (prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]));

  const allDone = checkedSteps.length === assembly.steps.length;
  const pct = Math.round((checkedSteps.length / assembly.steps.length) * 100);
  const stageVariant: AssemblyStageVariant = assembly.stageVariant ?? DEFAULT_STAGE_VARIANT;

  return (
    <article className={container({ width: "4xl", pad: "topSm" })}>
      <header className={surface({ padding: "lg", className: "editorial-grid-bg space-y-5" })}>
        <div className={s.headerRow()}>
          <div>
            <span className={cn(pill({ tone: "solid", mono: true, weight: "bold" }), "gap-1.5")}>
              <GiWrench className="h-3.5 w-3.5" /> {ui.kickerPrefix} · {assembly.serialCode}
            </span>
            <h1 className={cn(heading({ level: "format" }), "mt-3 font-black tracking-tight")}>{assembly.productName}</h1>
            <p className={text({ leading: "none", className: "mt-1 sm:text-base" })}>{assembly.productSubtitle}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className={surface({ variant: "inset", radius: "xl", className: "px-3.5 py-2 text-right text-xs" })}>
              {ui.difficultyLabel} <strong>{assembly.difficulty}</strong> · <strong>{assembly.estimatedMinutes} {ui.minutesUnit}</strong>
            </div>
            <button
              type="button"
              onClick={() => setCheckedSteps(allDone ? [] : assembly.steps.map((st) => st.stepNumber))}
              className={s.assembleAll()}
            >
              {allDone ? ui.disassembleAllLabel : ui.assembleAllLabel}
            </button>
          </div>
        </div>

        <Assembly3DStage
          assembledSteps={checkedSteps.length}
          totalSteps={assembly.steps.length}
          variant={stageVariant}
          stageTitle={assembly.stageTitle}
          parts3d={assembly.parts3d}
          checkedSteps={checkedSteps}
          onToggleStep={toggleStep}
        />

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span>{ui.progressHeading}</span>
            <span>{checkedSteps.length}/{assembly.steps.length} {ui.progressUnit} ({pct}%)</span>
          </div>
          <AlmanacProgress value={pct} tone="secondary" />
        </div>
      </header>

      <section className={surface({ padding: "lg", className: "mt-8" })}>
        <h2 className="mb-4 font-display text-xl font-bold">{ui.partsHeading}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {assembly.partsList.map((part) => (
            <div key={part.code} className={surface({ variant: "canvas", radius: "2xl", padding: "sm" })}>
              <span className={s.partCode()}>[{part.code}] × {part.qty}</span>
              <div className="mt-0.5 text-sm font-semibold"><RichMathText text={part.name} /></div>
              <div className="mt-1 text-xs text-ink-muted">{ui.conceptMatchPrefix} <RichMathText text={part.conceptMatch} /></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 space-y-4">
        {assembly.steps.map((step) => {
          const done = checkedSteps.includes(step.stepNumber);
          return (
            <div
              key={step.stepNumber}
              onClick={() => toggleStep(step.stepNumber)}
              className={s.step({ done })}
            >
              <div className={s.stepBody()}>
                <AssemblyDiagramSvg variant={stageVariant} stepNumber={step.stepNumber} />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {done ? (
                      <PiCheckSquareFill className={s.checkIcon({ done: true })} />
                    ) : (
                      <PiSquareDuotone className={s.checkIcon()} />
                    )}
                    <h3 className="font-display text-xl font-bold">
                      {ui.stepPrefix} {step.stepNumber}: <RichMathText text={step.title} />
                    </h3>
                    {done && (
                      <span className={pill({ tone: "secondary", size: "sm" })}>
                        <PiCheckCircleFill className="h-3.5 w-3.5" /> {ui.stepDoneBadge}
                      </span>
                    )}
                  </div>
                  <p className={text()}><RichMathText text={step.instruction} /></p>
                  {step.formula && <div className={s.formula()}><MathTex tex={step.formula} /></div>}
                  <p className={s.tip()}>{ui.tipPrefix} <RichMathText text={step.tip} /></p>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </article>
  );
}
