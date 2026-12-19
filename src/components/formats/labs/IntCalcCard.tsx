"use client";

import React from "react";
import { Eraser, Repeat } from "lucide-react";
import { map } from "lodash-es";
import type { IntCalcConfig, IntSlip, IntTex } from "@/data/schema/integers-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { fill } from "./inv-math";
import { boxText, pairText } from "./int-math";
import { IntCalcLog, IntCalcOutcome } from "./IntCalcResult";
import { IntEmbedPanel } from "./IntEmbedPanel";
import { ZigStepper } from "./ZigStepper";
import { useIntCalc, type IntField, type IntSide } from "./use-int-calc";
import { lab } from "./lab.styles";
import { int } from "./IntegersLabs.styles";

interface PickerProps {
  readonly config: IntCalcConfig;
  readonly side: IntSide;
  readonly value: IntSlip;
  readonly setField: (side: IntSide, field: IntField, v: number) => void;
  readonly swap: (side: IntSide) => void;
}

/** One slip on the table: its masuk and keluar, its box, and a button that swaps it for another slip of that box. */
function SlipPicker({ config, side, value, setField, swap }: PickerProps) {
  const caption = side === "x" ? config.xCaption : config.yCaption;
  const swapThisSide = () => swap(side);
  const changeIn = (v: number) => setField(side, "masuk", v);
  const changeOut = (v: number) => setField(side, "keluar", v);
  return (
    <div className={int.pickerCard()}>
      <div className={int.pickerHead()}>
        <span>{caption} {pairText(value)} · {boxText(value)}</span>
        <button type="button" onClick={swapThisSide} className={lab.toggle({ outlined: true })}>
          <Repeat className="mr-1 inline h-3.5 w-3.5" />{fill(config.swapLabel, { name: caption })}
        </button>
      </div>
      <div className={int.row()}>
        <ZigStepper label={config.masukLabel} value={value.masuk} max={config.max} onChange={changeIn} />
        <ZigStepper label={config.keluarLabel} value={value.keluar} max={config.max} onChange={changeOut} />
      </div>
    </div>
  );
}

/**
 * Lab 2 · the box calculator: +, × and ≤ of boxes are defined through one slip of each box. Swap a slip for
 * another of the same box and the log shows the result staying in its box (the operations are well defined);
 * the last tab sends each natural number n to the box [n, 0] and checks that sums, products and order survive.
 */
export function IntCalcCard({ config, tex }: { readonly config: IntCalcConfig; readonly tex: IntTex }) {
  const st = useIntCalc(config);
  const op = st.opWords;
  const opButtons = map(config.ops, ({ id, label }) => {
    const chooseThisOp = () => st.chooseOp(id);
    return (
      <button key={id} type="button" onClick={chooseThisOp} className={lab.toggle({ active: id === st.op })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const opBox = op ? (
    <div className="space-y-2">
      <p className={int.note()}><RichMathText text={op.note} /></p>
      <div className={int.texBox()}><MathTex tex={op.ruleTex} /></div>
    </div>
  ) : null;
  const calcBody = st.op === "embed" ? (
    <IntEmbedPanel config={config} tex={tex} m={st.m} n={st.n} setM={st.setM} setN={st.setN} />
  ) : (
    <div className={int.layout()}>
      <div className={int.panel()}>
        <div className={int.pickers()}>
          <SlipPicker config={config} side="x" value={st.x} setField={st.setField} swap={st.swap} />
          <SlipPicker config={config} side="y" value={st.y} setField={st.setField} swap={st.swap} />
        </div>
        <IntCalcOutcome config={config} tex={tex} op={st.op} x={st.x} y={st.y} />
      </div>
      <div className={int.panel()}>
        <IntCalcLog config={config} log={st.log} steady={st.steady} />
        <button type="button" onClick={st.clearLog} className={lab.toggle({ outlined: true })}>
          <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
        </button>
      </div>
    </div>
  );
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={int.row()}>
        {opButtons}
      </div>
      {opBox}

      {calcBody}
    </section>
  );
}
