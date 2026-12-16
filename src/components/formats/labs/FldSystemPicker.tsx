"use client";

import React from "react";
import { map } from "lodash-es";
import type { FldSystemId, FldSystemWords } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

interface FldSystemPickerProps {
  label: string;
  extraTag: string;
  systems: FldSystemWords[];
  active: FldSystemId;
  onChoose: (id: FldSystemId) => void;
}

/** The row of number systems brought to the inspection; the clocks carry an "extra" badge. */
export function FldSystemPicker({ label, extraTag, systems, active, onChoose }: FldSystemPickerProps) {
  return (
    <div className={fld.row()}>
      <span className={lab.label()}>{label}</span>
      {map(systems, (s) => (
        <button key={s.id} type="button" aria-pressed={s.id === active} onClick={() => onChoose(s.id)} className={lab.toggle({ active: s.id === active, outlined: true })}>
          <RichMathText text={s.label} />
          {s.extra && <span className={fld.extra()}>{extraTag}</span>}
        </button>
      ))}
    </div>
  );
}
