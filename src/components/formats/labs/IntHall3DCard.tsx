"use client";

import React, { useMemo } from "react";
import { Archive, RotateCcw } from "lucide-react";
import type { IntHallConfig } from "@/data/schema/integers-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { fill } from "./inv-math";
import { pairText } from "./int-math";
import { IntHall3D } from "./IntHall3D";
import { ZigStepper } from "./ZigStepper";
import { useIntHall } from "./use-int-hall";
import { lab } from "./lab.styles";
import { int } from "./IntegersLabs.styles";

/**
 * Lab 3 · the auction hall in 3D: Wahyu lays each boat's slip on the table, its crates in and out stacked beside
 * it; "file" sends the slip flying into Mbah Sumi's box for its balance. Boxes fill with slips that look nothing
 * alike yet share a balance; click a box to read them. The steppers write a slip of your own.
 */
export function IntHall3DCard({ config }: { readonly config: IntHallConfig }) {
  const st = useIntHall(config);
  const words = useMemo(
    () => ({ stageIn: config.stageIn, stageOut: config.stageOut, sumi: config.stageSumi, wahyu: config.stageWahyu }),
    [config.stageIn, config.stageOut, config.stageSumi, config.stageWahyu]
  );

  const changeIn = (v: number) => st.setField("masuk", v);
  const changeOut = (v: number) => st.setField("keluar", v);
  const filedNote = st.filedLine ? <p className={int.step({ tone: "gold" })}><RichMathText text={st.filedLine} /></p> : null;
  const pickedNote = st.pickedLine ? <p className={int.verdict({ ok: true })}><RichMathText text={st.pickedLine} /></p> : null;
  const doneNote = st.isDone ? <p className={int.note()}><RichMathText text={config.doneLine} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={int.row()}>
        <ZigStepper label={config.masukLabel} value={st.current.masuk} max={config.max} onChange={changeIn} />
        <ZigStepper label={config.keluarLabel} value={st.current.keluar} max={config.max} onChange={changeOut} />
        <button type="button" onClick={st.file} className={lab.toggle({ active: true })}>
          <Archive className="mr-1 inline h-3.5 w-3.5" />{config.fileLabel}
        </button>
        <button type="button" onClick={st.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <IntHall3D max={config.max} words={words} view={st.view} hint={config.stageHint} onPick={st.pick} />

      <div className={int.legend()}>
        <span className={int.legendItem()}><span className={int.swatch({ kind: "in" })} />{config.legendIn}</span>
        <span className={int.legendItem()}><span className={int.swatch({ kind: "out" })} />{config.legendOut}</span>
        <span className={int.legendItem()}><span className={int.swatch({ kind: "box" })} />{config.legendBox}</span>
      </div>

      <div className={int.panel()}>
        <p className={int.step()}>
          <RichMathText text={fill(config.tableLine, { boat: st.current.boat, pair: pairText(st.current) })} />
        </p>
        {filedNote}
        {pickedNote}
        {doneNote}
      </div>
    </section>
  );
}
