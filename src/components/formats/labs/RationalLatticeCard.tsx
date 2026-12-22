"use client";

import React from "react";
import { PiEraserBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { RationalLatticeConfiguration, RationalLatticePreset } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { RationalLatticeSvg } from "./RationalLatticeSvg";
import { RationalLatticeReadout } from "./RationalLatticeReadout";
import { useRationalLattice } from "./use-rational-lattice";
import type { RationalWriters } from "./rational-text";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { rational } from "./RationalsLabs.styles";

const RATIONAL_LATTICE_CARD = {
  latticeColumn: { className: "min-w-0 space-y-2" },
  goldDot: { className: rational.dot({ kind: "gold" }) },
  tealDot: { className: rational.dot({ kind: "teal" }) },
  forbiddenMark: { className: "font-bold text-primary" },
} as const;

interface RationalLatticeCardProps {
  readonly configuration: RationalLatticeConfiguration;
  readonly writers: RationalWriters;
}

/**
 * Lab 1 · the pegboard of pairs. Every point ⟨a, b⟩ of a window of ℤ × ℤ is a blend of a measures of leaves to
 * b of water; the row b = 0 is forbidden. Picking a pair lights its whole class, the line through the origin in
 * both directions; a second pick is checked against the first by a × d = b × c.
 */
export function RationalLatticeCard({ configuration, writers }: RationalLatticeCardProps) {
  const lattice = useRationalLattice(configuration);
  const renderPresetButton = ({ id, label }: RationalLatticePreset) => {
    const chooseThisPreset = () => lattice.choosePreset(id);
    const presetButtonClassName = lab.toggle({ active: id === lattice.presetId, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPreset} className={presetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = lattice.preset ? <RichLine className={rational.note()} text={lattice.preset.note} /> : null;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <LabelledRow className={rational.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={lattice.clear} />
      </LabelledRow>
      {presetNote}

      <div className={rational.layout()}>
        <div {...RATIONAL_LATTICE_CARD.latticeColumn}>
          <div className={rational.board()}>
            <RationalLatticeSvg
              lattice={lattice}
              halfSpan={configuration.size}
              horizontalLabel={configuration.numeratorAxis}
              verticalLabel={configuration.denominatorAxis}
              pairText={writers.stagePair}
            />
          </div>
          <div className={rational.legend()}>
            <LegendItem
              className={rational.legendItem()}
              swatch={RATIONAL_LATTICE_CARD.goldDot.className}
              label={configuration.legendFirst}
            />
            <LegendItem
              className={rational.legendItem()}
              swatch={RATIONAL_LATTICE_CARD.tealDot.className}
              label={configuration.legendSecond}
            />
            <span className={rational.legendItem()}>
              <span {...RATIONAL_LATTICE_CARD.forbiddenMark}>×</span>
              {configuration.forbiddenTag}
            </span>
          </div>
        </div>
        <RationalLatticeReadout configuration={configuration} lattice={lattice} writers={writers} />
      </div>
    </LabCard>
  );
}
