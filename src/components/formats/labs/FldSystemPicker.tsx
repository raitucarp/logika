"use client";

import React from "react";
import { map } from "lodash-es";
import type { FldSystemId, FldSystemWords } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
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
    return (
      <button key={id} type="button" aria-pressed={id === active} onClick={chooseSystem} className={lab.toggle({ active: id === active, outlined: true })}>
        <RichMathText text={label} />
        {extraTagMark}
      </button>
    );
  });
  return (
    <div className={fld.row()}>
      <span className={lab.label()}>{label}</span>
      {systemButtons}
    </div>
  );
}
