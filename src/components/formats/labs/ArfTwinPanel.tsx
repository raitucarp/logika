"use client";

import React from "react";
import { Repeat } from "lucide-react";
import { map } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { ZigStepper } from "./ZigStepper";
import type { ArfTwinState } from "./use-arf-twin";
import { ArfIlirBody } from "./ArfIlirBody";
import { ArfBonBody } from "./ArfBonBody";
import { lab } from "./lab.styles";
import { arf } from "./ArithReflectionsLabs.styles";

interface ArfTwinPanelProps {
  config: ArfTwinConfig;
  tex: ArfTex;
  st: ArfTwinState;
}

/**
 * The twin workbench's controls: x and y, the operation, a button that moves Ulu's representatives along their
 * classes, and the rival set against Tukang Ulu: Tukang Ilir (mirrored pairs) or Mang Dullah's bon book.
 */
export function ArfTwinPanel({ config, tex, st }: ArfTwinPanelProps) {
  return (
    <div className="space-y-4">
      <div className={arf.row()}>
        <ZigStepper label={config.xLabel} value={st.x} min={-config.max} max={config.max} onChange={st.setX} />
        <ZigStepper label={config.yLabel} value={st.y} min={-config.max} max={config.max} onChange={st.setY} />
        <button type="button" onClick={st.nextShift} className={lab.toggle({ outlined: true })}>
          <Repeat className="mr-1 inline h-3.5 w-3.5" />{config.shiftLabel}
        </button>
      </div>
      <div className={arf.row()}>
        {map(config.ops, (o) => (
          <button key={o.id} type="button" onClick={() => st.setOp(o.id)} className={lab.toggle({ active: o.id === st.op })}>
            <RichMathText text={o.label} />
          </button>
        ))}
      </div>
      <div className="space-y-1.5">
        <span className={arf.stepHead()}>{config.rivalLabel}</span>
        <div className={lab.segment({ className: "w-fit flex-wrap" })}>
          {map(config.rivals, (r) => (
            <button key={r.id} type="button" onClick={() => st.setRival(r.id)} className={lab.segmentItem({ active: r.id === st.rival })}>
              {r.label}
            </button>
          ))}
        </div>
      </div>
      {st.shift > 0 && <p className={arf.stepHead()}><RichMathText text={fill(config.shiftNote, { k: st.shift })} /></p>}
      {st.rival === "ilir" ? <ArfIlirBody config={config} tex={tex} st={st} /> : <ArfBonBody config={config} tex={tex} st={st} />}
    </div>
  );
}
