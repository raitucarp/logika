"use client";

import React from "react";
import { FastForward, HandPlatter, RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { EquFeastConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EquFeast3D } from "./EquFeast3D";
import { useEquFeast } from "./use-equ-feast";
import { numText } from "./equ-math";
import { fill } from "./inv-math";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

/**
 * Lab 3 · the begibung in 3D: Inaq Sinah lays one plate by each diner and never counts. When the stack and the
 * circle run out together the two are "sama banyak"; a diner left without a plate, or plates left on the stack,
 * show they are not matched. The endless circle never runs out, and still every guest gets a plate.
 */
export function EquFeast3DCard({ config }: { config: EquFeastConfig }) {
  const feast = useEquFeast(config);
  const { state, mode, endless, spec, max } = feast;
  const done = !endless && state.laid >= max;
  const nameOf = (i: number) => spec.before[i] ?? "";
  const status = match({ laid: state.laid, done, endless })
    .with({ laid: 0 }, () => config.idleLine)
    .with({ endless: true }, ({ laid }) => fill(config.endlessLine, { n: numText(laid - 1), m: numText(feast.plateOf(laid - 1)) }))
    .with({ done: false }, ({ laid }) => fill(config.layLine, { a: nameOf(laid - 1), k: laid }))
    .when(() => spec.diners > spec.plates, () => fill(config.moreDinersLine, { a: nameOf(spec.plates) }))
    .when(() => spec.plates > spec.diners, () => config.morePlatesLine)
    .otherwise(() => config.matchLine);
  const picked = state.picked;
  const tag =
    picked === null
      ? null
      : fill(picked < state.laid ? config.pickedHas : config.pickedNone, {
          a: endless ? numText(picked) : nameOf(picked),
          m: numText(feast.plateOf(picked)),
        });

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={equ.row()}>
        {map(config.modes, (m) => (
          <button key={m.id} type="button" onClick={() => feast.pickMode(m.id)} className={lab.toggle({ active: m.id === mode?.id, outlined: true })}>
            <RichMathText text={m.label} />
          </button>
        ))}
      </div>
      <p className={equ.note()}><RichMathText text={mode?.note ?? ""} /></p>

      <div className={equ.row()}>
        <button type="button" onClick={feast.layNext} disabled={state.laid >= max} className={lab.toggle({ active: state.laid < max })}>
          <HandPlatter className="mr-1 inline h-3.5 w-3.5" />{config.layNextLabel}
        </button>
        <button type="button" onClick={feast.layAll} disabled={state.laid >= max} className={lab.toggle({ outlined: true })}>
          <FastForward className="mr-1 inline h-3.5 w-3.5" />{config.layAllLabel}
        </button>
        <button type="button" onClick={feast.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <EquFeast3D spec={spec} view={{ laid: state.laid, picked }} hint={config.stageHint} tag={tag} onPick={feast.pick} />

      <div className={equ.panel()}>
        <p className={equ.step({ tone: done ? (spec.diners === spec.plates ? "ok" : "warn") : "gold" })}><RichMathText text={status} /></p>
        {done && <p className={equ.verdict({ ok: spec.diners === spec.plates })}><RichMathText text={spec.diners === spec.plates ? config.verdictYes : config.verdictNo} /></p>}
        {endless && <p className={equ.note()}><RichMathText text={config.endlessNote} /></p>}
      </div>
    </section>
  );
}
