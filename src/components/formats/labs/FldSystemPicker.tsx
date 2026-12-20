"use client";

import React from "react";
import { map } from "lodash-es";
import type { FldSystemId, FldSystemWords } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

interface FldSystemPickerProps {
  readonly label: string;
  readonly extraTag: string;
  readonly systems: FldSystemWords[];
  readonly active: FldSystemId;
  readonly onChoose: (id: FldSystemId) => void;
}

/** The row of number systems brought to the inspection; the clocks carry an "extra" badge. */
export function FldSystemPicker({ label, extraTag, systems, active, onChoose }: FldSystemPickerProps) {
  const systemButtons = map(systems, ({ id, extra, label }) => {
    const chooseSystem = () => onChoose(id);
    const extraTagMark = extra ? <span className={fld.extra()}>{extraTag}</span> : null;
    const systemButtonClassName = lab.toggle({ active: id === active, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} aria-pressed={id === active} onClick={chooseSystem} className={systemButtonClassName}>
        <RichMathText text={label} />
        {extraTagMark}
      </button>
    );
  });
  return (
    <LabelledRow className={fld.row()} label={label}>
      {systemButtons}
    </LabelledRow>
  );
}
