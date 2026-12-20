"use client";

import React from "react";
import { Repeat } from "lucide-react";
import { map } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { ZigStepper } from "./ZigStepper";
import type { ArfTwinState } from "./use-arf-twin";
import { ArfIlirBody } from "./ArfIlirBody";
import { ArfBonBody } from "./ArfBonBody";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { arf } from "./ArithReflectionsLabs.styles";

interface ArfTwinPanelProps {
  readonly config: ArfTwinConfig;
  readonly tex: ArfTex;
  readonly st: ArfTwinState;
}

/**
 * The twin workbench's controls: x and y, the operation, a button that moves Ulu's representatives along their
 * classes, and the rival set against Tukang Ulu: Tukang Ilir (mirrored pairs) or Mang Dullah's bon book.
 */
export function ArfTwinPanel({ config, tex, st }: ArfTwinPanelProps) {
  const opButtons = map(config.ops, ({ id, label }) => {
    const chooseOp = () => st.setOp(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseOp} className={lab.toggle({ active: id === st.op })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const rivalButtons = map(config.rivals, ({ id, label }) => {
    const chooseRival = () => st.setRival(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRival} className={lab.segmentItem({ active: id === st.rival })}>
        {label}
      </button>
    );
  });
  const shiftNote = st.shift > 0 ? <RichLine className={arf.stepHead()} text={fill(config.shiftNote, { k: st.shift })} /> : null;
  const rivalBody =
    st.rival === "ilir" ? <ArfIlirBody config={config} tex={tex} st={st} /> : <ArfBonBody config={config} tex={tex} st={st} />;
  return (
    <div className={LAB_STACKS.widest}>
      <div className={arf.row()}>
        <ZigStepper label={config.xLabel} value={st.x} min={-config.max} max={config.max} onChange={st.setX} />
        <ZigStepper label={config.yLabel} value={st.y} min={-config.max} max={config.max} onChange={st.setY} />
        <LabAction icon={Repeat} label={config.shiftLabel} onClick={st.nextShift} />
      </div>
      <div className={arf.row()}>{opButtons}</div>
      <LabelledRow className={LAB_STACKS.close} label={config.rivalLabel} labelClassName={arf.stepHead()}>
        <div className={LAB_LOOKS.wrappingSegment}>{rivalButtons}</div>
      </LabelledRow>
      {shiftNote}
      {rivalBody}
    </div>
  );
}
