"use client";

import React from "react";
import { includes, map } from "lodash-es";
import type { CutLevel } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

interface CutLevelChipsProps {
  readonly label: string;
  readonly levels: CutLevel[];
  readonly active: string[];
  readonly onPick: (id: string) => void;
}

/** A row of level chips under a small caption; several may be active at once. */
export function CutLevelChips({ label, levels, active, onPick }: CutLevelChipsProps) {
  const renderLevelButton = ({ id, label }: CutLevel) => {
    const pickLevel = () => onPick(id);
    const levelButtonClassName = lab.toggle({ active: includes(active, id), outlined: true });
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        aria-pressed={includes(active, id)}
        onClick={pickLevel}
        className={levelButtonClassName}
      >
        <RichMathText text={label} />
      </button>
    );
  };
  const levelButtons = map(levels, renderLevelButton);
  return (
    <LabelledRow className={LAB_STACKS.regular} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={cut.row()}>{levelButtons}</div>
    </LabelledRow>
  );
}
