import React from "react";
import { PiCheckCircleFill, PiCheckSquareFill, PiSquareDuotone } from "react-icons/pi";
import type { AssemblyStageVariant, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { pill, surface, text } from "@/components/ui/recipes";
import { AssemblyDiagramSvg } from "./AssemblyDiagramSvg";
import { assembly as s } from "./AssemblyFormat.styles";

const ui = formatsUi.assembly;

type Assembly = TopicContent["assembly"];
type AssemblyPart = Assembly["partsList"][number];
type AssemblyStep = Assembly["steps"][number];

export function PartCard({ part: { code, qty, name, conceptMatch } }: { readonly part: AssemblyPart }) {
  return (
    <div className={surface({ variant: "canvas", radius: "2xl", padding: "sm" })}>
      <span className={s.partCode()}>
        [{code}] × {qty}
      </span>
      <div className="mt-0.5 text-sm font-semibold">
        <RichMathText text={name} />
      </div>
      <div className="mt-1 text-xs text-ink-muted">
        {ui.conceptMatchPrefix} <RichMathText text={conceptMatch} />
      </div>
    </div>
  );
}

function StepCheck({ isDone }: { readonly isDone: boolean }) {
  if (isDone) return <PiCheckSquareFill className={s.checkIcon({ done: true })} />;
  return <PiSquareDuotone className={s.checkIcon()} />;
}

function DoneBadge({ isDone }: { readonly isDone: boolean }) {
  if (!isDone) return null;
  return (
    <span className={pill({ tone: "secondary", size: "sm" })}>
      <PiCheckCircleFill className="h-3.5 w-3.5" /> {ui.stepDoneBadge}
    </span>
  );
}

function StepFormula({ formula }: { readonly formula?: string }) {
  if (!formula) return null;
  return (
    <div className={s.formula()}>
      <MathTex tex={formula} />
    </div>
  );
}

interface AssemblyStepCardProps {
  readonly step: AssemblyStep;
  readonly stageVariant: AssemblyStageVariant;
  readonly isDone: boolean;
  readonly onToggle: (stepNumber: number) => void;
}

/** One assembly step: its diagram, instruction and tip; clicking it ticks it off or back. */
export function AssemblyStepCard({ step, stageVariant, isDone, onToggle }: AssemblyStepCardProps) {
  const { stepNumber, title, instruction, formula, tip } = step;
  const toggleThisStep = () => onToggle(stepNumber);
  return (
    <div onClick={toggleThisStep} className={s.step({ done: isDone })}>
      <div className={s.stepBody()}>
        <AssemblyDiagramSvg variant={stageVariant} stepNumber={stepNumber} />
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <StepCheck isDone={isDone} />
            <h3 className="font-display text-xl font-bold">
              {ui.stepPrefix} {stepNumber}: <RichMathText text={title} />
            </h3>
            <DoneBadge isDone={isDone} />
          </div>
          <p className={text()}>
            <RichMathText text={instruction} />
          </p>
          <StepFormula formula={formula} />
          <p className={s.tip()}>
            {ui.tipPrefix} <RichMathText text={tip} />
          </p>
        </div>
      </div>
    </div>
  );
}
