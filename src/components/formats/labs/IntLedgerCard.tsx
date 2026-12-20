"use client";

import React from "react";
import { Eraser } from "lucide-react";
import { map } from "lodash-es";
import type { IntLedgerConfig } from "@/data/schema/integers-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { IntLedgerGrid } from "./IntLedgerGrid";
import { IntPairChecks, IntProperties, IntSlipLines } from "./IntLedgerChecks";
import { useIntLedger } from "./use-int-ledger";
import { LabCard } from "./LabCard";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { int } from "./IntegersLabs.styles";

const INT_LEDGER_CARD = {
  firstSwatch: { className: int.swatch({ kind: "a" }) },
  startSwatch: { className: int.swatch({ kind: "start" }) },
  moreSwatch: { className: int.swatch({ kind: "more" }) },
} as const;

interface LedgerBoardProps {
  readonly config: IntLedgerConfig;
  readonly st: ReturnType<typeof useIntLedger>;
}

/** The grid of pairs and the meaning of its colours. */
function LedgerBoard({ config, st }: LedgerBoardProps) {
  return (
    <div className={LAB_STACKS.regular}>
      <IntLedgerGrid
        size={config.size}
        picks={st.picks}
        names={config.pickNames}
        hovered={st.hovered}
        axisMasuk={config.axisMasuk}
        axisKeluar={config.axisKeluar}
        moreMark={config.moreMark}
        onPick={st.pick}
        onHover={st.hover}
      />
      <div className={int.legend()}>
        <LegendItem className={int.legendItem()} swatch={INT_LEDGER_CARD.firstSwatch.className} label={config.legendLine} />
        <LegendItem className={int.legendItem()} swatch={INT_LEDGER_CARD.startSwatch.className} label={config.legendStart} />
        <LegendItem className={int.legendItem()} swatch={INT_LEDGER_CARD.moreSwatch.className} label={config.legendMore} />
      </div>
    </div>
  );
}

/**
 * Lab 1 · the ledger board: every slip ⟨masuk, keluar⟩ of the quarter-plane ℕ² is a dot. Pick a slip and its
 * whole box lights up as a diagonal line that runs past the window's edge; pick two or three and read the check
 * a + d = c + b, and the proof that ∼ is reflexive, symmetric and transitive, in the slips' own numbers.
 */
export function IntLedgerCard({ config }: { readonly config: IntLedgerConfig }) {
  const st = useIntLedger(config);
  const presetButtons = map(config.presets, ({ id, label }) => {
    const chooseThisPreset = () => st.choosePreset(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPreset} className={lab.toggle({ active: id === st.preset?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNote = st.preset ? <RichLine className={int.note()} text={st.preset.note} /> : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={int.row()} label={config.presetsLabel}>
        {presetButtons}
        <LabAction icon={Eraser} label={config.clearLabel} onClick={st.clear} />
      </LabelledRow>
      {presetNote}

      <div className={int.layout()}>
        <LedgerBoard config={config} st={st} />
        <div className={int.panel()}>
          <IntSlipLines config={config} picks={st.picks} />
          <IntPairChecks config={config} picks={st.picks} />
        </div>
      </div>

      <IntProperties config={config} picks={st.picks} />
    </LabCard>
  );
}
