"use client";

import React from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { map, size, zip } from "lodash-es";
import type { FldSqrtWords } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { TWO, decimalCut, inCut, ltChain, nextUp, sq, sqChain, sub, writeBig, writePairs } from "./fld-sqrt";
import { MAX_RUNGS, type FldProofState } from "./use-fld-proof";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

/** One of the source's chains: each line in letters beside its two sides computed for the current p. */
function Chain({ label, lines, sides, w }: { readonly label: string; readonly lines: string[]; readonly sides: ReturnType<typeof writePairs>; readonly w: FldSqrtWords }) {
  const chainRows = map(zip(lines, sides), ([sym, side], i) => {
    if (!sym || !side) return null;
    const { isOk, l, r } = side;
    const sidesText = fill(isOk ? w.sidesTrue : w.sidesFalse, { l, r });
    return (
      <div key={i} className={fld.proofRow()}>
        <span className={fld.proofSym()}><RichMathText text={sym} /></span>
        <span className={fld.proofNum()}><RichMathText text={sidesText} /></span>
      </div>
    );
  });
  return (
    <div className="space-y-1.5">
      <span className={fld.label()}>{label}</span>
      {chainRows}
    </div>
  );
}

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
    return (
      <button key={id} type="button" aria-pressed={id === state.start?.id} onClick={chooseThisStart} className={lab.toggle({ active: id === state.start?.id, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const insideClassName = fld.step({ tone: isInside ? "ok" : "warn" });
  const insideText = fill(isInside ? w.inLine : w.outLine, slots);
  const ladderIntro = isInside ? (
    <>
      <p className={fld.step({ tone: "gold" })}><RichMathText text={fill(w.qLine, slots)} /></p>
      <Chain label={w.ltLabel} lines={w.ltChain} sides={writePairs(ltChain(p))} w={w} />
      <Chain label={w.sqLabel} lines={w.sqChain} sides={writePairs(sqChain(p))} w={w} />
    </>
  ) : null;
  const isClimbDisabled = !isInside || state.rungCount >= MAX_RUNGS;
  const ladderRows = map(state.steps, (r, k) => (
    <p key={k}>
      <RichMathText text={fill(w.ladderRow, { k: k + 1, p: writeBig(r), gap: writeBig(sub(TWO, sq(r))), dec: decimalCut(r, 6, w.decimalMark) })} />
    </p>
  ));
  const noMaxNote = isInside ? <p className={fld.step({ tone: "ok" })}><RichMathText text={w.noMaxNote} /></p> : null;
  const limitNote = isInside && size(state.steps) >= MAX_RUNGS ? <p className={fld.note()}><RichMathText text={w.limitNote} /></p> : null;
  return (
    <div className="space-y-4">
      <p className={fld.note()}><RichMathText text={w.intro} /></p>
      <div className={fld.row()}>
        <span className={lab.label()}>{w.startsLabel}</span>
        {startButtons}
      </div>

      <p className={insideClassName}><RichMathText text={insideText} /></p>
      {ladderIntro}

      <div className={fld.row()}>
        <button type="button" disabled={isClimbDisabled} onClick={state.climb} className={lab.toggle({ active: true, className: "disabled:opacity-40" })}>
          <ArrowUpRight className="mr-1 inline h-3.5 w-3.5" />{w.stepLabel}
        </button>
        <button type="button" onClick={state.reset} className={lab.toggle({ outlined: true })}><RotateCcw className="mr-1 inline h-3.5 w-3.5" />{w.resetLabel}</button>
      </div>

      <div className={fld.ladder()}>
        <span className={fld.label()}>{w.ladderLabel}</span>
        {ladderRows}
      </div>
      {noMaxNote}
      {limitNote}
    </div>
  );
}
