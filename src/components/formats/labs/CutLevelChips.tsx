"use client";

import React from "react";
import { includes, map } from "lodash-es";
import type { CutLevel } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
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
  const levelButtons = map(levels, ({ id, label }) => {
    const pickLevel = () => onPick(id);
    return (
      <button key={id} type="button" aria-pressed={includes(active, id)} onClick={pickLevel} className={lab.toggle({ active: includes(active, id), outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
      <div className={cut.row()}>
        {levelButtons}
      </div>
    </div>
  );
}
