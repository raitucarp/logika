"use client";

import React from "react";
import { Eraser } from "lucide-react";
import { map } from "lodash-es";
import type { RatLatticeConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { RatLatticeSvg } from "./RatLatticeSvg";
import { RatLatticeReadout } from "./RatLatticeReadout";
import { useRatLattice } from "./use-rat-lattice";
import type { RatWriters } from "./rat-text";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

const RAT_LATTICE_CARD = {
  latticeColumn: { className: "min-w-0 space-y-2" },
  goldDot: { className: rat.dot({ kind: "gold" }) },
  tealDot: { className: rat.dot({ kind: "teal" }) },
  forbiddenMark: { className: "font-bold text-primary" },
} as const;

/**
 * Lab 1 · the pegboard of pairs. Every point ⟨a, b⟩ of a window of ℤ × ℤ is a blend of a measures of leaves to
 * b of water; the row b = 0 is forbidden. Picking a pair lights its whole class, the line through the origin in
 * both directions; a second pick is checked against the first by a × d = b × c.
 */
export function RatLatticeCard({ config, w }: { readonly config: RatLatticeConfig; readonly w: RatWriters }) {
  const lattice = useRatLattice(config);

  const presetButtons = map(config.presets, ({ id, label }) => {
    const chooseThisPreset = () => lattice.choosePreset(id);
    const presetButtonClassName = lab.toggle({ active: id === lattice.presetId, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPreset} className={presetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNote = lattice.preset ? <RichLine className={rat.note()} text={lattice.preset.note} /> : null;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={rat.row()} label={config.presetsLabel}>
        {presetButtons}
        <LabAction icon={Eraser} label={config.clearLabel} onClick={lattice.clear} />
      </LabelledRow>
      {presetNote}

      <div className={rat.layout()}>
        <div {...RAT_LATTICE_CARD.latticeColumn}>
          <div className={rat.board()}>
            <RatLatticeSvg lattice={lattice} n={config.size} axisA={config.axisA} axisB={config.axisB} pairText={w.stagePair} />
          </div>
          <div className={rat.legend()}>
            <LegendItem className={rat.legendItem()} swatch={RAT_LATTICE_CARD.goldDot.className} label={config.legendFirst} />
            <LegendItem className={rat.legendItem()} swatch={RAT_LATTICE_CARD.tealDot.className} label={config.legendSecond} />
            <span className={rat.legendItem()}>
              <span {...RAT_LATTICE_CARD.forbiddenMark}>×</span>
              {config.forbiddenTag}
            </span>
          </div>
        </div>
        <RatLatticeReadout config={config} lattice={lattice} w={w} />
      </div>
    </LabCard>
  );
}
