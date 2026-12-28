import React from "react";
import { PiCheckCircleFill, PiCheckSquareFill, PiSquareDuotone } from "react-icons/pi";
import type { AssemblyStageVariant, TopicAssembly } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { ICON_SIZES } from "@/components/ui/attributes";
import { flexBox, heading, pill, surface, text } from "@/components/ui/recipes";
import { AssemblyDiagramSvg } from "./AssemblyDiagramSvg";
import { assembly as assemblyStyles } from "./AssemblyFormat.styles";

const ui = formatsUi.assembly;
const CLASS_NAMES = {
  part: surface({ variant: "canvas", radius: "2xl", padding: "sm" }),
  partName: text({ tone: "inherit", leading: "none", weight: "semibold", className: "mt-0.5" }),
  partConcept: "mt-1 text-xs text-ink-muted",
  doneCheck: assemblyStyles.checkIcon({ done: true }),
  doneBadge: pill({ tone: "secondary", size: "sm" }),
  stepWords: "flex-1 space-y-2",
  stepHead: flexBox({ wrap: true, gap: "2.5" }),
  stepTitle: heading({ level: "xl" }),
} as const;

type Assembly = TopicAssembly;
type AssemblyPart = Assembly["partsList"][number];
type AssemblyStep = Assembly["steps"][number];

interface PartCardProps {
  readonly part: AssemblyPart;
}

/** One part of the model, and the concept it stands for. */
export function PartCard({ part: { code, quantity, name, conceptMatch } }: PartCardProps) {
  return (
    <div className={CLASS_NAMES.part}>
      <span className={assemblyStyles.partCode()}>
        [{code}] × {quantity}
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

interface StepCheckProps {
  readonly isDone: boolean;
}

function StepCheck({ isDone }: StepCheckProps) {
  if (isDone) return <PiCheckSquareFill className={CLASS_NAMES.doneCheck} />;
  return <PiSquareDuotone className={assemblyStyles.checkIcon()} />;
}

function DoneBadge({ isDone }: StepCheckProps) {
  if (!isDone) return null;
  return (
    <span className={CLASS_NAMES.doneBadge}>
      <PiCheckCircleFill className={ICON_SIZES.sm} /> {ui.stepDoneBadge}
    </span>
  );
}

interface StepFormulaProps {
  readonly formula?: string;
}

function StepFormula({ formula }: StepFormulaProps) {
  if (!formula) return null;
  return (
    <div className={assemblyStyles.formula()}>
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

type StepHeadProps = Pick<AssemblyStepCardProps, "step" | "isDone">;

/** The step's tick, number, title, and badge once it is done. */
const StepHead = ({ step: { stepNumber, title }, isDone }: StepHeadProps) => (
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
    <div onClick={toggleThisStep} className={assemblyStyles.step({ done: isDone })}>
      <div className={assemblyStyles.stepBody()}>
        <AssemblyDiagramSvg variant={stageVariant} stepNumber={stepNumber} />
        <div className={CLASS_NAMES.stepWords}>
          <StepHead step={step} isDone={isDone} />
          <p className={text()}>
            <RichMathText text={instruction} />
          </p>
          <StepFormula formula={formula} />
          <p className={assemblyStyles.tip()}>
            {ui.tipPrefix} <RichMathText text={tip} />
          </p>
        </div>
      </div>
    </div>
  );
}
