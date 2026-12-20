"use client";

import React, { useMemo, useState } from "react";
import { find, map, range } from "lodash-es";
import type { FunctionKindNatConfiguration, FunctionKindNatFunctionId } from "@/data/schema/function-kinds-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { natWindow } from "./function-kind-nat-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { functionKind } from "./FunctionKindsLabs.styles";
import { FUNCTION_KIND_NATURAL_CARD, WindowVersusWhole, WindowStrip } from "./FunctionKindNaturalCard-parts";
import type { FunctionKindNatFunctionCopy } from "@/data/schema/function-kinds-lab-nat";

interface FunctionKindNaturalCardProps {
  readonly configuration: FunctionKindNatConfiguration;
}

/** Lab 2: the four functions on ℕ of the lesson, seen through a finite window of arguments and values. */
export function FunctionKindNaturalCard({ configuration }: FunctionKindNaturalCardProps) {
  const [mappingId, setMappingId] = useState<FunctionKindNatFunctionId>(configuration.functions[0]?.id ?? "constant");
  const [windowSize, setWindowSize] = useState(configuration.windowStart);
  const [picked, setPicked] = useState<number | null>(null);
  const copy = find(configuration.functions, { id: mappingId }) ?? configuration.functions[0];
  const win = useMemo(() => natWindow(copy.id, windowSize), [copy.id, windowSize]);

  const choose = (id: FunctionKindNatFunctionId) => {
    setMappingId(id);
    setPicked(null);
  };
  const resize = (size: number) => {
    setWindowSize(size);
    setPicked(null);
  };
  const renderFunctionButton = ({ id, label }: FunctionKindNatFunctionCopy) => {
    const chooseFunction = () => choose(id);
    const functionButtonClassName = lab.toggle({ active: id === copy.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseFunction} className={functionButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const functionButtons = map(configuration.functions, renderFunctionButton);
  const renderSizeButton = (size: number) => {
    const resizeWindow = () => resize(size);
    const sizeButtonClassName = lab.toggle({ active: size === windowSize, shape: "circle" });
    return (
      <button key={size} type={BUTTON_TYPE} onClick={resizeWindow} className={sizeButtonClassName}>
        {size}
      </button>
    );
  };
  const sizeButtons = map(range(configuration.windowMin, configuration.windowMax + 1), renderSizeButton);
  const togglePicked = (y: number) => setPicked(picked === y ? null : y);

  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.functionsLabel}>
        {functionButtons}
      </LabelledRow>
      <div className={functionKind.texBox()}>
        <MathTex tex={copy.tex} {...FUNCTION_KIND_NATURAL_CARD.rule} />
      </div>
      <RichLine className={prop.note()} text={copy.note} />

      <LabelledRow className={FUNCTION_KIND_NATURAL_CARD.windowRow.className} label={configuration.windowLabel}>
        {sizeButtons}
      </LabelledRow>

      <WindowStrip configuration={configuration} picked={picked} win={win} togglePicked={togglePicked} />

      <WindowVersusWhole configuration={configuration} win={win} functionCopy={copy} />
    </LabCard>
  );
}
