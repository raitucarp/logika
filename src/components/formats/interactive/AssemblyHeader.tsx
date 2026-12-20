import React from "react";
import { GiWrench } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { AlmanacProgress } from "@/components/ui/primitives";
import { heading, pill, surface, text } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import { assembly as assemblyStyles } from "./AssemblyFormat.styles";

const ui = formatsUi.assembly;
const PROGRESS_TONE = "secondary";
const CLASS_NAMES = {
  kicker: joinClassNames(pill({ tone: "solid", mono: true, weight: "bold" }), "gap-1.5"),
  title: joinClassNames(heading({ level: "format" }), "mt-3 font-black tracking-tight"),
  subtitle: text({ leading: "none", className: "mt-1 sm:text-base" }),
  aside: "flex flex-col items-end gap-2",
  difficulty: surface({ variant: "inset", radius: "xl", className: "px-3.5 py-2 text-right text-xs" }),
  progress: "space-y-1.5",
  progressLine: "flex justify-between text-xs font-semibold",
} as const;

type Assembly = TopicContent["assembly"];

interface ProductTitleProps {
  readonly assembly: Assembly;
}

const ProductTitle = ({ assembly: { serialCode, productName, productSubtitle } }: ProductTitleProps) => (
  <div>
    <span className={CLASS_NAMES.kicker}>
      <GiWrench className={ICON_SIZES.sm} /> {ui.kickerPrefix} · {serialCode}
    </span>
    <h1 className={CLASS_NAMES.title}>{productName}</h1>
    <p className={CLASS_NAMES.subtitle}>{productSubtitle}</p>
  </div>
);

interface AssemblyHeaderProps {
  readonly assembly: Assembly;
  readonly isAllDone: boolean;
  readonly onToggleAll: () => void;
}

/** What is being built, how hard it is, and a button that builds it all or takes it apart. */
export function AssemblyHeader({ assembly, isAllDone, onToggleAll }: AssemblyHeaderProps) {
  const { difficulty, estimatedMinutes } = assembly;
  const toggleAllLabel = isAllDone ? ui.disassembleAllLabel : ui.assembleAllLabel;
  return (
    <div className={assemblyStyles.headerRow()}>
      <ProductTitle assembly={assembly} />
      <div className={CLASS_NAMES.aside}>
        <div className={CLASS_NAMES.difficulty}>
          {ui.difficultyLabel} <strong>{difficulty}</strong> ·{" "}
          <strong>
            {estimatedMinutes} {ui.minutesUnit}
          </strong>
        </div>
        <button type={BUTTON_TYPE} onClick={onToggleAll} className={assemblyStyles.assembleAll()}>
          {toggleAllLabel}
        </button>
      </div>
    </div>
  );
}

interface AssemblyProgressProps {
  readonly doneCount: number;
  readonly stepCount: number;
}

/** How many steps are done, in numbers and as a bar. */
export function AssemblyProgress({ doneCount, stepCount }: AssemblyProgressProps) {
  const progressPercent = Math.round((doneCount / stepCount) * 100);
  return (
    <div className={CLASS_NAMES.progress}>
      <div className={CLASS_NAMES.progressLine}>
        <span>{ui.progressHeading}</span>
        <span>
          {doneCount}/{stepCount} {ui.progressUnit} ({progressPercent}%)
        </span>
      </div>
      <AlmanacProgress value={progressPercent} tone={PROGRESS_TONE} />
    </div>
  );
}
