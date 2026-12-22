"use client";

import { PiArrowUpRightBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { map, size, zip } from "lodash-es";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import {
  TWO,
  decimalCut,
  inCut,
  lessChain,
  nextUp,
  square,
  squareChain,
  sub,
  writeBig,
  writePairs,
} from "./field-square-root";
import { MAX_RUNGS } from "./use-field-proof";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { field } from "./OrderedFieldsLabs.styles";
import type { FieldSquareRootStart } from "@/data/schema/ordered-fields-lab-proof";
import type { BigFraction } from "./field-square-root";
import type { ChainProps, FieldSquareRootPanelProps, RenderChainRowInput } from "./field-square-root-panel-types";

/** One of the source's chains: each line in letters beside its two sides computed for the current p. */
function Chain({ label, lines, sides, words }: ChainProps) {
  const renderChainRow = ([symmetric, side]: [string | undefined, RenderChainRowInput | undefined], index: number) => {
    if (!symmetric || !side) return null;
    const { isOk, lower, upper } = side;
    const sidesText = fill(isOk ? words.sidesTrue : words.sidesFalse, { l: lower, r: upper });
    return (
      <div key={index} className={field.proofRow()}>
        <span className={field.proofSymbol()}>
          <RichMathText text={symmetric} />
        </span>
        <span className={field.proofNumber()}>
          <RichMathText text={sidesText} />
        </span>
      </div>
    );
  };
  const chainRows = map(zip(lines, sides), renderChainRow);
  return (
    <LabelledRow className={LAB_STACKS.close} label={label} labelClassName={field.label()}>
      {chainRows}
    </LabelledRow>
  );
}

const FIELD_SQUARE_ROOT_PANEL = {
  goldStep: { className: field.step({ tone: "gold" }) },
  okStep: { className: field.step({ tone: "ok" }) },
  climbButton: { type: BUTTON_TYPE, className: lab.toggle({ active: true, className: "disabled:opacity-40" }) },
} as const;

/**
 * The √2 cut {p : p < 0 or p² < 2} has no greatest member: from any positive p in it, q = (2p + 2)/(p + 2) is
 * larger and still in it. Each line of the source's two chains is recomputed exactly for the current p, and the
 * ladder climbs rung by rung towards √2 without ever reaching a top.
 */
export function FieldSquareRootPanel({ words, state }: FieldSquareRootPanelProps) {
  const fraction = state.currentRoot;
  const isInside = inCut(fraction);
  const slots = { p: writeBig(fraction), pp: writeBig(square(fraction)), q: writeBig(nextUp(fraction)) };
  const renderStart = ({ id, label }: FieldSquareRootStart) => {
    const chooseThisStart = () => state.chooseStart(id);
    const startButtonClassName = lab.toggle({ active: id === state.start?.id, outlined: true });
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        aria-pressed={id === state.start?.id}
        onClick={chooseThisStart}
        className={startButtonClassName}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const startButtons = map(words.starts, renderStart);
  const insideClassName = field.step({ tone: isInside ? "ok" : "warn" });
  const insideText = fill(isInside ? words.inLine : words.outLine, slots);
  const ladderIntro = isInside ? (
    <>
      <RichLine className={FIELD_SQUARE_ROOT_PANEL.goldStep.className} text={fill(words.nextPointLine, slots)} />
      <Chain label={words.lessLabel} lines={words.lessChain} sides={writePairs(lessChain(fraction))} words={words} />
      <Chain
        label={words.squareLabel}
        lines={words.squareChain}
        sides={writePairs(squareChain(fraction))}
        words={words}
      />
    </>
  ) : null;
  const isClimbDisabled = !isInside || state.rungCount >= MAX_RUNGS;
  const renderLadderRow = (step: BigFraction, index: number) => {
    const ladderRowText = fill(words.ladderRow, {
      k: index + 1,
      p: writeBig(step),
      gap: writeBig(sub(TWO, square(step))),
      dec: decimalCut(step, 6, words.decimalMark),
    });
    return <RichLine key={index} text={ladderRowText} />;
  };
  const ladderRows = map(state.steps, renderLadderRow);
  const noMaxNote = isInside ? (
    <RichLine className={FIELD_SQUARE_ROOT_PANEL.okStep.className} text={words.noMaxNote} />
  ) : null;
  const limitNote =
    isInside && size(state.steps) >= MAX_RUNGS ? <RichLine className={field.note()} text={words.limitNote} /> : null;
  return (
    <div className={LAB_STACKS.widest}>
      <RichLine className={field.note()} text={words.intro} />
      <LabelledRow className={field.row()} label={words.startsLabel}>
        {startButtons}
      </LabelledRow>

      <RichLine className={insideClassName} text={insideText} />
      {ladderIntro}

      <div className={field.row()}>
        <button {...FIELD_SQUARE_ROOT_PANEL.climbButton} disabled={isClimbDisabled} onClick={state.climb}>
          <PiArrowUpRightBold className={LAB_LOOKS.leadingIcon} />
          {words.stepLabel}
        </button>
        <LabAction icon={PiArrowCounterClockwiseBold} label={words.resetLabel} onClick={state.reset} />
      </div>

      <LabelledRow className={field.ladder()} label={words.ladderLabel} labelClassName={field.label()}>
        {ladderRows}
      </LabelledRow>
      {noMaxNote}
      {limitNote}
    </div>
  );
}
