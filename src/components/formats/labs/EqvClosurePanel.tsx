"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, map } from "lodash-es";
import type {
  EquivalenceGraphCopy,
  EquivalencePropertyCopy,
  EquivalencePropertyId,
} from "@/data/schema/equivalence-lab";
import { RichMathText } from "@/components/RichMathText";
import type { EqvVerdict } from "./eqv-relation-math";
import { fillSlots, witnessSlots } from "./eqv-format";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvClosurePanelProps {
  properties: EquivalencePropertyCopy[];
  verdicts: EqvVerdict[];
  copy: EquivalenceGraphCopy;
  focused: EquivalencePropertyId | null;
  onFocus: (id: EquivalencePropertyId | null) => void;
  onClose: (id: EquivalencePropertyId) => void;
}

/** The three requirements: each says whether it holds, why not, and offers to add what is missing. */
export function EqvClosurePanel({ properties, verdicts, copy, focused, onFocus, onClose }: EqvClosurePanelProps) {
  return (
    <ul className={eqv.panel()}>
      {map(properties, (p) => {
        const witness = find(verdicts, { id: p.id })?.witness ?? null;
        const ok = witness === null;
        return (
          <li key={p.id} className={eqv.checkItem({ ok })}>
            <button type="button" onClick={() => onFocus(focused === p.id ? null : p.id)} className={eqv.checkHead({ className: "w-full text-left" })}>
              <span className={eqv.checkName()}>
                {ok ? <CheckCircle2 className={eqv.checkMark({ ok: true })} /> : <XCircle className={eqv.checkMark()} />}
                {p.name}
              </span>
              <span className={eqv.tag({ ok })}>{ok ? copy.holdsTag : copy.breaksTag}</span>
            </button>
            {focused === p.id && <p className={eqv.checkNote()}><RichMathText text={p.definition} /></p>}
            <p className={eqv.checkNote()}>
              <RichMathText text={ok ? p.holdsNote : fillSlots(p.breakNote, witnessSlots(witness))} />
            </p>
            {!ok && (
              <button type="button" onClick={() => onClose(p.id)} className={lab.toggle({ shape: "pill", outlined: true, className: "border" })}>
                {p.closeLabel}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
