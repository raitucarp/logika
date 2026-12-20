"use client";

import React from "react";
import { map } from "lodash-es";
import type { FieldSystemId, FieldSystemWords } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { lab } from "./lab.styles";
import { field } from "./OrderedFieldsLabs.styles";

interface FieldSystemPickerProps {
  readonly label: string;
  readonly extraTag: string;
  readonly systems: FieldSystemWords[];
  readonly active: FieldSystemId;
  readonly onChoose: (id: FieldSystemId) => void;
}

/** The row of number systems brought to the inspection; the clocks carry an "extra" badge. */
export function FieldSystemPicker({ label, extraTag, systems, active, onChoose }: FieldSystemPickerProps) {
  const renderSystemButton = ({ id, extra, label }: FieldSystemWords) => {
    const chooseSystem = () => onChoose(id);
    const extraTagMark = extra ? <span className={field.extra()}>{extraTag}</span> : null;
    const systemButtonClassName = lab.toggle({ active: id === active, outlined: true });
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        aria-pressed={id === active}
        onClick={chooseSystem}
        className={systemButtonClassName}
      >
        <RichMathText text={label} />
        {extraTagMark}
      </button>
    );
  };
  const systemButtons = map(systems, renderSystemButton);
  return (
    <LabelledRow className={field.row()} label={label}>
      {systemButtons}
    </LabelledRow>
  );
}
