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
function Chain({ label, lines, sides, w }: { label: string; lines: string[]; sides: ReturnType<typeof writePairs>; w: FldSqrtWords }) {
  return (
    <div className="space-y-1.5">
      <span className={fld.label()}>{label}</span>
      {map(zip(lines, sides), ([sym, side], i) =>
        sym && side ? (
          <div key={i} className={fld.proofRow()}>
            <span className={fld.proofSym()}><RichMathText text={sym} /></span>
            <span className={fld.proofNum()}><RichMathText text={fill(side.ok ? w.sidesTrue : w.sidesFalse, { l: side.l, r: side.r })} /></span>
          </div>
        ) : null
      )}
    </div>
  );
}

/**
 * The √2 cut {p : p < 0 or p² < 2} has no greatest member: from any positive p in it, q = (2p + 2)/(p + 2) is
 * larger and still in it. Each line of the source's two chains is recomputed exactly for the current p, and the
 * ladder climbs rung by rung towards √2 without ever reaching a top.
 */
export function FldSqrtPanel({ w, state }: { w: FldSqrtWords; state: FldProofState }) {
  const p = state.p;
  const inside = inCut(p);
  const slots = { p: writeBig(p), pp: writeBig(sq(p)), q: writeBig(nextUp(p)) };

  return (
    <div className="space-y-4">
      <p className={fld.note()}><RichMathText text={w.intro} /></p>
      <div className={fld.row()}>
        <span className={lab.label()}>{w.startsLabel}</span>
        {map(w.starts, (s) => (
          <button key={s.id} type="button" aria-pressed={s.id === state.start?.id} onClick={() => state.chooseStart(s.id)} className={lab.toggle({ active: s.id === state.start?.id, outlined: true })}>
            <RichMathText text={s.label} />
          </button>
        ))}
      </div>

      <p className={fld.step({ tone: inside ? "ok" : "warn" })}><RichMathText text={fill(inside ? w.inLine : w.outLine, slots)} /></p>
      {inside && (
        <>
          <p className={fld.step({ tone: "gold" })}><RichMathText text={fill(w.qLine, slots)} /></p>
          <Chain label={w.ltLabel} lines={w.ltChain} sides={writePairs(ltChain(p))} w={w} />
          <Chain label={w.sqLabel} lines={w.sqChain} sides={writePairs(sqChain(p))} w={w} />
        </>
      )}

      <div className={fld.row()}>
        <button type="button" disabled={!inside || state.rungCount >= MAX_RUNGS} onClick={state.climb} className={lab.toggle({ active: true, className: "disabled:opacity-40" })}>
          <ArrowUpRight className="mr-1 inline h-3.5 w-3.5" />{w.stepLabel}
        </button>
        <button type="button" onClick={state.reset} className={lab.toggle({ outlined: true })}><RotateCcw className="mr-1 inline h-3.5 w-3.5" />{w.resetLabel}</button>
      </div>

      <div className={fld.ladder()}>
        <span className={fld.label()}>{w.ladderLabel}</span>
        {map(state.steps, (r, k) => (
          <p key={k}>
            <RichMathText text={fill(w.ladderRow, { k: k + 1, p: writeBig(r), gap: writeBig(sub(TWO, sq(r))), dec: decimalCut(r, 6, w.decimalMark) })} />
          </p>
        ))}
      </div>
      {inside && <p className={fld.step({ tone: "ok" })}><RichMathText text={w.noMaxNote} /></p>}
      {inside && size(state.steps) >= MAX_RUNGS && <p className={fld.note()}><RichMathText text={w.limitNote} /></p>}
    </div>
  );
}
