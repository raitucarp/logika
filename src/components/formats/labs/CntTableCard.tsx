"use client";

import React from "react";
import { Dices, Eraser, ListChecks, Play, UserRound } from "lucide-react";
import { map, take } from "lodash-es";
import type { CntNames, CntTableConfig } from "@/data/schema/cantor-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CntListGrid } from "./CntListGrid";
import { CntTableReadout } from "./CntTableReadout";
import { fill } from "./inv-math";
import { useCntTable } from "./use-cnt-table";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";

/**
 * Lab 1 · Mpok Romlah's sheet of guest lists. Each house x writes g(x) ⊆ A; the list nobody holds,
 * A̅ = {x ∈ A | x ∉ g(x)}, is built house by house from the flipped diagonal, and every row differs from it at
 * its own house. The counter sets the n houses against the 2ⁿ possible lists; "only itself" is x ↦ {x}.
 */
export function CntTableCard({ config, names }: { config: CntTableConfig; names: CntNames }) {
  const t = useCntTable(config, names);
  const { state } = t;
  const houses = take(names.houses, state.n);

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={cnt.row()}>
        {map(config.sizes, (n) => (
          <button key={n} type="button" onClick={() => t.setSize(n)} className={lab.toggle({ active: state.n === n, outlined: true })}>
            {fill(config.sizeLabel, { n })}
          </button>
        ))}
      </div>
      <div className={cnt.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => t.choose(p.id)} className={lab.toggle({ active: state.presetId === p.id })}>
            <RichMathText text={p.label} />
          </button>
        ))}
        <button type="button" onClick={t.random} className={lab.toggle({ outlined: true })}>
          <Dices className="mr-1 inline h-3.5 w-3.5" />{config.randomLabel}
        </button>
        <button type="button" onClick={t.onlySelf} className={lab.toggle({ active: t.self, outlined: true })}>
          <UserRound className="mr-1 inline h-3.5 w-3.5" />{config.selfLabel}
        </button>
        <button type="button" onClick={t.clear} className={lab.toggle({ outlined: true })}>
          <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
        </button>
      </div>
      <div className={cnt.texBox()}><MathTex tex={`${names.gTex} \\qquad ${names.barTex}`} /></div>

      <div className={cnt.layout()}>
        <div className={cnt.panel()}>
          <CntListGrid
            houses={houses}
            grid={state.grid}
            bar={t.bar}
            built={state.built}
            compare={state.compare}
            cornerLabel={config.cornerLabel}
            listName={names.listName}
            barName={names.barName}
            onToggle={t.toggle}
            onPickRow={t.pickRow}
          />
          <p className={lab.label()}><RichMathText text={`${config.toggleHint} ${config.diagonalHead}`} /></p>
          <div className={cnt.row()}>
            <button type="button" onClick={t.buildNext} disabled={t.done} className={lab.toggle({ active: !t.done })}>
              <ListChecks className="mr-1 inline h-3.5 w-3.5" />{config.buildNextLabel}
            </button>
            <button type="button" onClick={t.buildAll} disabled={t.done} className={lab.toggle({ outlined: true })}>
              <Play className="mr-1 inline h-3.5 w-3.5" />{config.buildAllLabel}
            </button>
          </div>
        </div>
        <CntTableReadout
          config={config}
          shorts={t.shorts}
          grid={state.grid}
          bar={t.bar}
          built={state.built}
          compare={state.compare}
          held={t.held}
          self={t.self}
        />
      </div>
    </section>
  );
}
