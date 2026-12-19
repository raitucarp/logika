import React from "react";
import { PiCheckCircleFill, PiCheckSquareFill, PiSquareDuotone } from "react-icons/pi";
import type { AssemblyStageVariant, TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import { pill, surface, text } from "@/components/ui/recipes";
import { AssemblyDiagramSvg } from "./AssemblyDiagramSvg";
import { assembly as s } from "./AssemblyFormat.styles";

const ui = formatsUi.assembly;
const CLASS_NAMES = {
  part: surface({ variant: "canvas", radius: "2xl", padding: "sm" }),
  partName: "mt-0.5 text-sm font-semibold",
  partConcept: "mt-1 text-xs text-ink-muted",
  doneCheck: s.checkIcon({ done: true }),
  doneBadge: pill({ tone: "secondary", size: "sm" }),
  stepWords: "flex-1 space-y-2",
  stepHead: "flex flex-wrap items-center gap-2.5",
  stepTitle: "font-display text-xl font-bold",
} as const;

type Assembly = TopicContent["assembly"];
type AssemblyPart = Assembly["partsList"][number];
type AssemblyStep = Assembly["steps"][number];

/** One part of the model, and the concept it stands for. */
export function PartCard({ part: { code, qty, name, conceptMatch } }: { readonly part: AssemblyPart }) {
  return (
    <div className={CLASS_NAMES.part}>
      <span className={s.partCode()}>
        [{code}] × {qty}
      </span>
      <div className={CLASS_NAMES.partName}>
        <RichMathText text={name} />
      </div>
      <div className={CLASS_NAMES.partConcept}>
        {ui.conceptMatchPrefix} <RichMathText text={conceptMatch} />
      </div>
    </div>
  );
}

function StepCheck({ isDone }: { readonly isDone: boolean }) {
  if (isDone) return <PiCheckSquareFill className={CLASS_NAMES.doneCheck} />;
  return <PiSquareDuotone className={s.checkIcon()} />;
}

function DoneBadge({ isDone }: { readonly isDone: boolean }) {
  if (!isDone) return null;
  return (
    <span className={CLASS_NAMES.doneBadge}>
      <PiCheckCircleFill className={ICON_SIZES.sm} /> {ui.stepDoneBadge}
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

/** The step's tick, number, title, and badge once it is done. */
const StepHead = ({ step: { stepNumber, title }, isDone }: Pick<AssemblyStepCardProps, "step" | "isDone">) => (
  <div className={CLASS_NAMES.stepHead}>
    <StepCheck isDone={isDone} />
    <h3 className={CLASS_NAMES.stepTitle}>
      {ui.stepPrefix} {stepNumber}: <RichMathText text={title} />
    </h3>
    <DoneBadge isDone={isDone} />
  </div>
);

/** One assembly step: its diagram, instruction and tip; clicking it ticks it off or back. */
export function AssemblyStepCard({ step, stageVariant, isDone, onToggle }: AssemblyStepCardProps) {
  const { stepNumber, instruction, formula, tip } = step;
  const toggleThisStep = () => onToggle(stepNumber);
  return (
    <div onClick={toggleThisStep} className={s.step({ done: isDone })}>
      <div className={s.stepBody()}>
        <AssemblyDiagramSvg variant={stageVariant} stepNumber={stepNumber} />
        <div className={CLASS_NAMES.stepWords}>
          <StepHead step={step} isDone={isDone} />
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
