"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, map } from "lodash-es";
import type { EquivalenceGraphCopy, EquivalencePropertyCopy, EquivalencePropertyId } from "@/data/schema/equivalence-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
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

const EQV_CLOSURE_PANEL = {
  okCheckMark: { className: eqv.checkMark({ ok: true }) },
  closeButton: { type: BUTTON_TYPE, className: lab.toggle({ shape: "pill", outlined: true, className: "border" }) },
  checkButton: { type: BUTTON_TYPE, className: eqv.checkHead({ className: "w-full text-left" }) },
} as const;

/** The three requirements: each says whether it holds, why not, and offers to add what is missing. */
export function EqvClosurePanel({ properties, verdicts, copy, focused, onFocus, onClose }: EqvClosurePanelProps) {
  const propertyRows = map(properties, ({ id, name, definition, holdsNote, breakNote, closeLabel }) => {
    const witness = find(verdicts, { id })?.witness ?? null;
    const isOk = witness === null;
    const toggleFocus = () => onFocus(focused === id ? null : id);
    const stateIcon = isOk ? <CheckCircle2 {...EQV_CLOSURE_PANEL.okCheckMark} /> : <XCircle className={eqv.checkMark()} />;
    const stateTag = isOk ? copy.holdsTag : copy.breaksTag;
    const definitionNote = focused === id ? <RichLine className={eqv.checkNote()} text={definition} /> : null;
    const stateNote = isOk ? holdsNote : fillSlots(breakNote, witnessSlots(witness));
    const closeThis = () => onClose(id);
    const closeButton = !isOk ? (
      <button {...EQV_CLOSURE_PANEL.closeButton} onClick={closeThis}>
        {closeLabel}
      </button>
    ) : null;
    return (
      <li key={id} className={eqv.checkItem({ ok: isOk })}>
        <button {...EQV_CLOSURE_PANEL.checkButton} onClick={toggleFocus}>
          <span className={eqv.checkName()}>
            {stateIcon}
            {name}
          </span>
          <span className={eqv.tag({ ok: isOk })}>{stateTag}</span>
        </button>
        {definitionNote}
        <RichLine className={eqv.checkNote()} text={stateNote} />
        {closeButton}
      </li>
    );
  });
  return <ul className={eqv.panel()}>{propertyRows}</ul>;
}
