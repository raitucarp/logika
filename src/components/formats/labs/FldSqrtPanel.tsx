"use client";

import React from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { map, size, zip } from "lodash-es";
import type { FldSqrtWords } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { TWO, decimalCut, inCut, ltChain, nextUp, sq, sqChain, sub, writeBig, writePairs } from "./fld-sqrt";
import { MAX_RUNGS, type FldProofState } from "./use-fld-proof";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

/** One of the source's chains: each line in letters beside its two sides computed for the current p. */
function Chain({
  label,
  lines,
  sides,
  w,
}: {
  readonly label: string;
  readonly lines: string[];
  readonly sides: ReturnType<typeof writePairs>;
  readonly w: FldSqrtWords;
}) {
  const chainRows = map(zip(lines, sides), ([sym, side], i) => {
    if (!sym || !side) return null;
    const { isOk, l, r } = side;
    const sidesText = fill(isOk ? w.sidesTrue : w.sidesFalse, { l, r });
    return (
      <div key={i} className={fld.proofRow()}>
        <span className={fld.proofSym()}>
          <RichMathText text={sym} />
        </span>
        <span className={fld.proofNum()}>
          <RichMathText text={sidesText} />
        </span>
      </div>
    );
  });
  return (
    <LabelledRow className={LAB_STACKS.close} label={label} labelClassName={fld.label()}>
      {chainRows}
    </LabelledRow>
  );
}

const FLD_SQRT_PANEL = {
  goldStep: { className: fld.step({ tone: "gold" }) },
  okStep: { className: fld.step({ tone: "ok" }) },
  climbButton: { type: BUTTON_TYPE, className: lab.toggle({ active: true, className: "disabled:opacity-40" }) },
} as const;

/**
 * The √2 cut {p : p < 0 or p² < 2} has no greatest member: from any positive p in it, q = (2p + 2)/(p + 2) is
 * larger and still in it. Each line of the source's two chains is recomputed exactly for the current p, and the
 * ladder climbs rung by rung towards √2 without ever reaching a top.
 */
export function FldSqrtPanel({ w, state }: { readonly w: FldSqrtWords; readonly state: FldProofState }) {
  const p = state.p;
  const isInside = inCut(p);
  const slots = { p: writeBig(p), pp: writeBig(sq(p)), q: writeBig(nextUp(p)) };

  const startButtons = map(w.starts, ({ id, label }) => {
    const chooseThisStart = () => state.chooseStart(id);
    const startButtonClassName = lab.toggle({ active: id === state.start?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} aria-pressed={id === state.start?.id} onClick={chooseThisStart} className={startButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const insideClassName = fld.step({ tone: isInside ? "ok" : "warn" });
  const insideText = fill(isInside ? w.inLine : w.outLine, slots);
  const ladderIntro = isInside ? (
    <>
      <RichLine className={FLD_SQRT_PANEL.goldStep.className} text={fill(w.qLine, slots)} />
      <Chain label={w.ltLabel} lines={w.ltChain} sides={writePairs(ltChain(p))} w={w} />
      <Chain label={w.sqLabel} lines={w.sqChain} sides={writePairs(sqChain(p))} w={w} />
    </>
  ) : null;
  const isClimbDisabled = !isInside || state.rungCount >= MAX_RUNGS;
  const ladderRows = map(state.steps, (r, k) => {
    const ladderRowText = fill(w.ladderRow, {
      k: k + 1,
      p: writeBig(r),
      gap: writeBig(sub(TWO, sq(r))),
      dec: decimalCut(r, 6, w.decimalMark),
    });
    return <RichLine key={k} text={ladderRowText} />;
  });
  const noMaxNote = isInside ? <RichLine className={FLD_SQRT_PANEL.okStep.className} text={w.noMaxNote} /> : null;
  const limitNote = isInside && size(state.steps) >= MAX_RUNGS ? <RichLine className={fld.note()} text={w.limitNote} /> : null;
  return (
    <div className={LAB_STACKS.widest}>
      <RichLine className={fld.note()} text={w.intro} />
      <LabelledRow className={fld.row()} label={w.startsLabel}>
        {startButtons}
      </LabelledRow>

      <RichLine className={insideClassName} text={insideText} />
      {ladderIntro}

      <div className={fld.row()}>
        <button {...FLD_SQRT_PANEL.climbButton} disabled={isClimbDisabled} onClick={state.climb}>
          <ArrowUpRight className={LAB_LOOKS.leadingIcon} />
          {w.stepLabel}
        </button>
        <LabAction icon={RotateCcw} label={w.resetLabel} onClick={state.reset} />
      </div>

      <LabelledRow className={fld.ladder()} label={w.ladderLabel} labelClassName={fld.label()}>
        {ladderRows}
      </LabelledRow>
      {noMaxNote}
      {limitNote}
    </div>
  );
}
