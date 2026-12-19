"use client";

import React from "react";
import { Eraser } from "lucide-react";
import { map } from "lodash-es";
import type { RatLatticeConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RatLatticeSvg } from "./RatLatticeSvg";
import { RatLatticeReadout } from "./RatLatticeReadout";
import { useRatLattice } from "./use-rat-lattice";
import type { RatWriters } from "./rat-text";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

/**
 * Lab 1 · the pegboard of pairs. Every point ⟨a, b⟩ of a window of ℤ × ℤ is a blend of a measures of leaves to
 * b of water; the row b = 0 is forbidden. Picking a pair lights its whole class, the line through the origin in
 * both directions; a second pick is checked against the first by a × d = b × c.
 */
export function RatLatticeCard({ config, w }: { readonly config: RatLatticeConfig; readonly w: RatWriters }) {
  const lattice = useRatLattice(config);

  const presetButtons = map(config.presets, ({ id, label }) => {
    const chooseThisPreset = () => lattice.choosePreset(id);
    return (
      <button key={id} type="button" onClick={chooseThisPreset} className={lab.toggle({ active: id === lattice.presetId, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNote = lattice.preset ? <p className={rat.note()}><RichMathText text={lattice.preset.note} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={rat.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={lattice.clear} className={lab.toggle({ outlined: true })}>
          <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
        </button>
      </div>
      {presetNote}

      <div className={rat.layout()}>
        <div className="min-w-0 space-y-2">
          <div className={rat.board()}>
            <RatLatticeSvg lattice={lattice} n={config.size} axisA={config.axisA} axisB={config.axisB} pairText={w.stagePair} />
          </div>
          <div className={rat.legend()}>
            <span className={rat.legendItem()}><span className={rat.dot({ kind: "gold" })} />{config.legendFirst}</span>
            <span className={rat.legendItem()}><span className={rat.dot({ kind: "teal" })} />{config.legendSecond}</span>
            <span className={rat.legendItem()}><span className="font-bold text-primary">×</span>{config.forbiddenTag}</span>
          </div>
        </div>
        <RatLatticeReadout config={config} lattice={lattice} w={w} />
      </div>
    </section>
  );
}
