"use client";

import React from "react";
import { Eraser } from "lucide-react";
import { map } from "lodash-es";
import type { IntLedgerConfig } from "@/data/schema/integers-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { IntLedgerGrid } from "./IntLedgerGrid";
import { IntPairChecks, IntProperties, IntSlipLines } from "./IntLedgerChecks";
import { useIntLedger } from "./use-int-ledger";
import { lab } from "./lab.styles";
import { int } from "./IntegersLabs.styles";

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
      <button key={id} type="button" onClick={chooseThisPreset} className={lab.toggle({ active: id === st.preset?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNote = st.preset ? <p className={int.note()}><RichMathText text={st.preset.note} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={int.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={st.clear} className={lab.toggle({ outlined: true })}>
          <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
        </button>
      </div>
      {presetNote}

      <div className={int.layout()}>
        <div className="space-y-2">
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
            <span className={int.legendItem()}><span className={int.swatch({ kind: "a" })} />{config.legendLine}</span>
            <span className={int.legendItem()}><span className={int.swatch({ kind: "start" })} />{config.legendStart}</span>
            <span className={int.legendItem()}><span className={int.swatch({ kind: "more" })} />{config.legendMore}</span>
          </div>
        </div>
        <div className={int.panel()}>
          <IntSlipLines config={config} picks={st.picks} />
          <IntPairChecks config={config} picks={st.picks} />
        </div>
      </div>

      <IntProperties config={config} picks={st.picks} />
    </section>
  );
}
