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
  readonly properties: EquivalencePropertyCopy[];
  readonly verdicts: EqvVerdict[];
  readonly copy: EquivalenceGraphCopy;
  readonly focused: EquivalencePropertyId | null;
  readonly onFocus: (id: EquivalencePropertyId | null) => void;
  readonly onClose: (id: EquivalencePropertyId) => void;
}

/** The three requirements: each says whether it holds, why not, and offers to add what is missing. */
export function EqvClosurePanel({ properties, verdicts, copy, focused, onFocus, onClose }: EqvClosurePanelProps) {
  const propertyRows = map(properties, ({ id, name, definition, holdsNote, breakNote, closeLabel }) => {
    const witness = find(verdicts, { id })?.witness ?? null;
    const isOk = witness === null;
    const toggleFocus = () => onFocus(focused === id ? null : id);
    const stateIcon = isOk ? <CheckCircle2 className={eqv.checkMark({ ok: true })} /> : <XCircle className={eqv.checkMark()} />;
    const stateTag = isOk ? copy.holdsTag : copy.breaksTag;
    const definitionNote = focused === id ? <p className={eqv.checkNote()}><RichMathText text={definition} /></p> : null;
    const stateNote = isOk ? holdsNote : fillSlots(breakNote, witnessSlots(witness));
    const closeThis = () => onClose(id);
    const closeButton = !isOk ? (
      <button type="button" onClick={closeThis} className={lab.toggle({ shape: "pill", outlined: true, className: "border" })}>
        {closeLabel}
      </button>
    ) : null;
    return (
      <li key={id} className={eqv.checkItem({ ok: isOk })}>
        <button type="button" onClick={toggleFocus} className={eqv.checkHead({ className: "w-full text-left" })}>
          <span className={eqv.checkName()}>
            {stateIcon}
            {name}
          </span>
          <span className={eqv.tag({ ok: isOk })}>{stateTag}</span>
        </button>
        {definitionNote}
        <p className={eqv.checkNote()}>
          <RichMathText text={stateNote} />
        </p>
        {closeButton}
      </li>
    );
  });
  return (
    <ul className={eqv.panel()}>
      {propertyRows}
    </ul>
  );
}
