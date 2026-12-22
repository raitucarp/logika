"use client";

import React from "react";
import { PiEraserBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { IntegerLedgerConfiguration, IntegerLedgerPreset } from "@/data/schema/integers-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { IntegerLedgerGrid } from "./IntegerLedgerGrid";
import { IntegerPairChecks, IntegerProperties, IntegerSlipLines } from "./IntegerLedgerChecks";
import { useIntegerLedger } from "./use-integer-ledger";
import { LabCard } from "./LabCard";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { integer } from "./IntegersLabs.styles";

const INTEGER_LEDGER_CARD = {
  firstSwatch: { className: integer.swatch({ kind: "a" }) },
  startSwatch: { className: integer.swatch({ kind: "start" }) },
  moreSwatch: { className: integer.swatch({ kind: "more" }) },
} as const;

interface LedgerBoardProps {
  readonly configuration: IntegerLedgerConfiguration;
  readonly state: ReturnType<typeof useIntegerLedger>;
}

/** The grid of pairs and the meaning of its colours. */
function LedgerBoard({ configuration, state }: LedgerBoardProps) {
  return (
    <div className={LAB_STACKS.regular}>
      <IntegerLedgerGrid
        size={configuration.size}
        picks={state.picks}
        names={configuration.pickNames}
        hovered={state.hovered}
        axisMasuk={configuration.axisMasuk}
        axisKeluar={configuration.axisKeluar}
        moreMark={configuration.moreMark}
        onPick={state.pick}
        onHover={state.hover}
      />
      <div className={integer.legend()}>
        <LegendItem
          className={integer.legendItem()}
          swatch={INTEGER_LEDGER_CARD.firstSwatch.className}
          label={configuration.legendLine}
        />
        <LegendItem
          className={integer.legendItem()}
          swatch={INTEGER_LEDGER_CARD.startSwatch.className}
          label={configuration.legendStart}
        />
        <LegendItem
          className={integer.legendItem()}
          swatch={INTEGER_LEDGER_CARD.moreSwatch.className}
          label={configuration.legendMore}
        />
      </div>
    </div>
  );
}

interface IntegerLedgerCardProps {
  readonly configuration: IntegerLedgerConfiguration;
}

/**
 * Lab 1 · the ledger board: every slip ⟨masuk, keluar⟩ of the quarter-plane ℕ² is a dot. Pick a slip and its
 * whole box lights up as a diagonal line that runs past the window's edge; pick two or three and read the check
 * a + d = c + b, and the proof that ∼ is reflexive, symmetric and transitive, in the slips' own numbers.
 */
export function IntegerLedgerCard({ configuration }: IntegerLedgerCardProps) {
  const state = useIntegerLedger(configuration);
  const renderPresetButton = ({ id, label }: IntegerLedgerPreset) => {
    const chooseThisPreset = () => state.choosePreset(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseThisPreset}
        className={lab.toggle({ active: id === state.preset?.id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };
  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = state.preset ? <RichLine className={integer.note()} text={state.preset.note} /> : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={integer.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={state.clear} />
      </LabelledRow>
      {presetNote}

      <div className={integer.layout()}>
        <LedgerBoard configuration={configuration} state={state} />
        <div className={integer.panel()}>
          <IntegerSlipLines configuration={configuration} picks={state.picks} />
          <IntegerPairChecks configuration={configuration} picks={state.picks} />
        </div>
      </div>

      <IntegerProperties configuration={configuration} picks={state.picks} />
    </LabCard>
  );
}
