"use client";

import React, { useState } from "react";
import { map, range, round } from "lodash-es";
import type { PartialFunctionStripConfiguration } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fillSlots } from "./partial-function-book-math";
import { decimalPlain, decimalTex, fractionPlain, fractionTex, reciprocal } from "./partial-function-strip-math";
import { partialFunction } from "./PartialLabs.styles";
import {
  STRIP_WIDTH,
  PAD,
  TOP_Y,
  LOW_Y,
  PARTIAL_FUNCTION_STRIP_PANEL,
  DefinedStrand,
  UndefinedStrand,
  StripAxis,
  ArgumentSlider,
} from "./PartialFunctionStripPanel-parts";

interface PartialFunctionStripPanelProps {
  readonly configuration: PartialFunctionStripConfiguration;
}

/** The example f(x) = 1/x on a strip of the real line: every x has its value below it, except x = 0. */
export function PartialFunctionStripPanel({ configuration }: PartialFunctionStripPanelProps) {
  const [x, setX] = useState(configuration.start);
  const { min, max, step } = configuration;
  const pixels = (number: number) =>
    round(PAD + ((Math.max(min, Math.min(max, number)) - min) / (max - min)) * (STRIP_WIDTH - 2 * PAD), 2);
  const value = reciprocal(x, step);
  const roundIndex = (index: number) => round(min + index * step, 4);
  const grid = map(range(0, Math.round((max - min) / step) + 1), roundIndex);
  const slots = value ? { x: decimalPlain(x), y: fractionPlain(value) } : { x: "0", y: "" };
  const texSlots = value ? { x: decimalTex(x), y: fractionTex(value) } : { x: "0", y: "" };
  const renderStrandPath = (gridInput: number) => {
    const gridReciprocal = reciprocal(gridInput, step);
    if (!gridReciprocal || Math.abs(gridReciprocal.value) > max) return null;
    const ghostArrowKey = `ghost-${gridInput}`;
    const ghostArrowPath = `M${pixels(gridInput)} ${TOP_Y} L${pixels(gridReciprocal.value)} ${LOW_Y}`;
    return <path key={ghostArrowKey} d={ghostArrowPath} {...PARTIAL_FUNCTION_STRIP_PANEL.ghostArrow} />;
  };

  const strandPaths = map(grid, renderStrandPath);
  const renderStripAxis = (y: number) => <StripAxis key={y} min={min} max={max} toPixels={pixels} y={y} />;
  const axes = map([TOP_Y, LOW_Y], renderStripAxis);
  const zeroX = pixels(0);
  const pickedStrand = value ? <DefinedStrand x={pixels(x)} y={pixels(value.value)} /> : <UndefinedStrand x={zeroX} />;
  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const valueTex = value ? fillSlots(configuration.definedTex, texSlots) : configuration.undefinedTex;
  const valueNote = value ? fillSlots(configuration.definedNote, slots) : configuration.undefinedNote;
  return (
    <div {...PARTIAL_FUNCTION_STRIP_PANEL.stripFrame}>
      <div>
        <h3 {...PARTIAL_FUNCTION_STRIP_PANEL.stripTitle}>
          <RichMathText text={configuration.title} />
        </h3>
        <RichLine className={PARTIAL_FUNCTION_STRIP_PANEL.stripHint.className} text={configuration.hint} />
      </div>
      <svg {...PARTIAL_FUNCTION_STRIP_PANEL.drawing}>
        <text {...PARTIAL_FUNCTION_STRIP_PANEL.argumentRowName}>{configuration.argumentLine}</text>
        <text {...PARTIAL_FUNCTION_STRIP_PANEL.valueRowName}>{configuration.valueLine}</text>
        {strandPaths}
        {axes}
        {pickedStrand}
      </svg>
      <ArgumentSlider configuration={configuration} min={min} max={max} step={step} x={x} changeX={changeX} />
      <div className={partialFunction.listing()}>
        <MathTex tex={valueTex} />
        <MathTex tex={configuration.domainTex} />
      </div>
      <RichLine className={partialFunction.note()} text={valueNote} />
    </div>
  );
}
