"use client";

import React, { useMemo, useState } from "react";
import { find, map, range } from "lodash-es";
import type { FnkNatConfig, FnkNatFunctionId } from "@/data/schema/function-kinds-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { natWindow } from "./fnk-nat-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnk } from "./FunctionKindsLabs.styles";
import { FNK_NATURAL_CARD, WindowVersusWhole, WindowStrip } from "./FnkNaturalCard-parts";

/** Lab 2: the four functions on ℕ of the lesson, seen through a finite window of arguments and values. */
export function FnkNaturalCard({ config }: { readonly config: FnkNatConfig }) {
  const [fnId, setFnId] = useState<FnkNatFunctionId>(config.functions[0]?.id ?? "constant");
  const [n, setN] = useState(config.windowStart);
  const [picked, setPicked] = useState<number | null>(null);
  const fn = find(config.functions, { id: fnId }) ?? config.functions[0];
  const win = useMemo(() => natWindow(fn.id, n), [fn.id, n]);

  const choose = (id: FnkNatFunctionId) => {
    setFnId(id);
    setPicked(null);
  };
  const resize = (size: number) => {
    setN(size);
    setPicked(null);
  };

  const functionButtons = map(config.functions, ({ id, label }) => {
    const chooseFunction = () => choose(id);
    const functionButtonClassName = lab.toggle({ active: id === fn.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseFunction} className={functionButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const sizeButtons = map(range(config.windowMin, config.windowMax + 1), (size) => {
    const resizeWindow = () => resize(size);
    const sizeButtonClassName = lab.toggle({ active: size === n, shape: "circle" });
    return (
      <button key={size} type={BUTTON_TYPE} onClick={resizeWindow} className={sizeButtonClassName}>
        {size}
      </button>
    );
  });
  const togglePicked = (y: number) => setPicked(picked === y ? null : y);

  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LabelledRow className={prop.row()} label={config.functionsLabel}>
        {functionButtons}
      </LabelledRow>
      <div className={fnk.texBox()}>
        <MathTex tex={fn.tex} {...FNK_NATURAL_CARD.rule} />
      </div>
      <RichLine className={prop.note()} text={fn.note} />

      <LabelledRow className={FNK_NATURAL_CARD.windowRow.className} label={config.windowLabel}>
        {sizeButtons}
      </LabelledRow>

      <WindowStrip config={config} picked={picked} win={win} togglePicked={togglePicked} />

      <WindowVersusWhole config={config} win={win} fn={fn} />
    </LabCard>
  );
}
