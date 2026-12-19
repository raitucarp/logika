"use client";

import React from "react";
import { Package, LifeBuoy, Plus, RotateCcw } from "lucide-react";
import type { ArfRiverConfig } from "@/data/schema/arith-reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { ArfRiver3D } from "./ArfRiver3D";
import { useArfRiver } from "./use-arf-river";
import { lab } from "./lab.styles";
import { arf } from "./ArithReflectionsLabs.styles";

/**
 * Lab 3 · the Musi in 3D: Tukang Ulu's bamboo raft house and Tukang Ilir's timber-log raft house, built from
 * different plans, take the same cargo. Each keeps its own record (⟨sacks, floats⟩ against the mirrored
 * ‖sacks, floats‖: other sets), yet both ride at the same depth on the gauge; a sack and a float together change
 * both records but not the depth.
 */
export function ArfRiver3DCard({ config }: { readonly config: ArfRiverConfig }) {
  const st = useArfRiver(config);
  const pairNote = st.isPaired ? <p className={arf.note()}><RichMathText text={config.pairNote} /></p> : null;
  const planNote = st.planLine ? <p className={arf.note()}><RichMathText text={st.planLine} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={arf.row()}>
        <button type="button" onClick={st.addCrate} disabled={st.isCrateFull} className={lab.toggle({ active: true, className: "disabled:opacity-50" })}>
          <Package className="mr-1 inline h-3.5 w-3.5" />{config.crateLabel}
        </button>
        <button type="button" onClick={st.addFloat} disabled={st.isFloatFull} className={lab.toggle({ className: "disabled:opacity-50" })}>
          <LifeBuoy className="mr-1 inline h-3.5 w-3.5" />{config.floatLabel}
        </button>
        <button type="button" onClick={st.addPair} disabled={st.isPairFull} className={lab.toggle({ outlined: true, className: "disabled:opacity-50" })}>
          <Plus className="mr-1 inline h-3.5 w-3.5" />{config.pairLabel}
        </button>
        <button type="button" onClick={st.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <ArfRiver3D max={config.max} view={st.view} hint={config.stageHint} onPick={st.pick} />

      <div className={arf.legend()}>
        <span className={arf.legendItem()}><span className={arf.swatch({ kind: "crate" })} />{config.legendCrate}</span>
        <span className={arf.legendItem()}><span className={arf.swatch({ kind: "float" })} />{config.legendFloat}</span>
        <span className={arf.legendItem()}><span className={arf.swatch({ kind: "line" })} />{config.legendLine}</span>
      </div>

      <div className={arf.layout()}>
        <p className={arf.side({ who: "ulu", className: "text-sm leading-relaxed text-ink" })}><RichMathText text={st.uluLine} /></p>
        <p className={arf.side({ who: "ilir", className: "text-sm leading-relaxed text-ink" })}><RichMathText text={st.ilirLine} /></p>
      </div>
      <p className={arf.verdict({ ok: true })}><RichMathText text={st.levelLine} /></p>
      {pairNote}
      {planNote}
    </section>
  );
}
