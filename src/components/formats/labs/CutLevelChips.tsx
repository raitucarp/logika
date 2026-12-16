"use client";

import React from "react";
import { includes, map } from "lodash-es";
import type { CutLevel } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

interface CutLevelChipsProps {
  label: string;
  levels: CutLevel[];
  active: string[];
  onPick: (id: string) => void;
}

/** A row of level chips under a small caption; several may be active at once. */
export function CutLevelChips({ label, levels, active, onPick }: CutLevelChipsProps) {
  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
      <div className={cut.row()}>
        {map(levels, (l) => (
          <button key={l.id} type="button" aria-pressed={includes(active, l.id)} onClick={() => onPick(l.id)} className={lab.toggle({ active: includes(active, l.id), outlined: true })}>
            <RichMathText text={l.label} />
          </button>
        ))}
      </div>
    </div>
  );
}
