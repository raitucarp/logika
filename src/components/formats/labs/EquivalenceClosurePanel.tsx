"use client";

import React from "react";
import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { find, map } from "lodash-es";
import type {
  EquivalenceGraphCopy,
  EquivalencePropertyCopy,
  EquivalencePropertyId,
} from "@/data/schema/equivalence-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import type { EquivalenceVerdict } from "./equivalence-relation-math";
import { fillSlots, witnessSlots } from "./equivalence-format";
import { lab } from "./lab.styles";
import { equivalence } from "./EquivalenceLabs.styles";

interface EquivalenceClosurePanelProps {
  readonly properties: EquivalencePropertyCopy[];
  readonly verdicts: EquivalenceVerdict[];
  readonly copy: EquivalenceGraphCopy;
  readonly focused: EquivalencePropertyId | null;
  readonly onFocus: (id: EquivalencePropertyId | null) => void;
  readonly onClose: (id: EquivalencePropertyId) => void;
}

const EQUIVALENCE_CLOSURE_PANEL = {
  okCheckMark: { className: equivalence.checkMark({ ok: true }) },
  closeButton: { type: BUTTON_TYPE, className: lab.toggle({ shape: "pill", outlined: true, className: "border" }) },
  checkButton: { type: BUTTON_TYPE, className: equivalence.checkHead({ className: "w-full text-left" }) },
} as const;

/** The three requirements: each says whether it holds, why not, and offers to add what is missing. */
export function EquivalenceClosurePanel({
  properties,
  verdicts,
  copy,
  focused,
  onFocus,
  onClose,
}: EquivalenceClosurePanelProps) {
  const renderPropertyRow = ({ id, name, definition, holdsNote, breakNote, closeLabel }: EquivalencePropertyCopy) => {
    const witness = find(verdicts, { id })?.witness ?? null;
    const isOk = witness === null;
    const toggleFocus = () => onFocus(focused === id ? null : id);
    const stateIcon = isOk ? (
      <PiCheckCircleBold {...EQUIVALENCE_CLOSURE_PANEL.okCheckMark} />
    ) : (
      <PiXCircleBold className={equivalence.checkMark()} />
    );
    const stateTag = isOk ? copy.holdsTag : copy.breaksTag;
    const definitionNote = focused === id ? <RichLine className={equivalence.checkNote()} text={definition} /> : null;
    const stateNote = isOk ? holdsNote : fillSlots(breakNote, witnessSlots(witness));
    const closeThis = () => onClose(id);
    const closeButton = !isOk ? (
      <button {...EQUIVALENCE_CLOSURE_PANEL.closeButton} onClick={closeThis}>
        {closeLabel}
      </button>
    ) : null;
    return (
      <li key={id} className={equivalence.checkItem({ ok: isOk })}>
        <button {...EQUIVALENCE_CLOSURE_PANEL.checkButton} onClick={toggleFocus}>
          <span className={equivalence.checkName()}>
            {stateIcon}
            {name}
          </span>
          <span className={equivalence.tag({ ok: isOk })}>{stateTag}</span>
        </button>
        {definitionNote}
        <RichLine className={equivalence.checkNote()} text={stateNote} />
        {closeButton}
      </li>
    );
  };
  const propertyRows = map(properties, renderPropertyRow);
  return <ul className={equivalence.panel()}>{propertyRows}</ul>;
}
