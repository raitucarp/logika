"use client";

import React from "react";
import { compact, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionKindNatConfiguration } from "@/data/schema/function-kinds-lab";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { FunctionKindNaturalStrip } from "./FunctionKindNaturalStrip";
import { type NatValue, type NatWindow } from "./function-kind-nat-math";
import { fill } from "./function-kind-kind-math";
import { LAB_LOOKS } from "./lab-looks";
import { prop } from "./PropertiesLabs.styles";
import { functionKind } from "./FunctionKindsLabs.styles";
import type { FunctionKindNatFunctionCopy } from "@/data/schema/function-kinds-lab-nat";

interface RenderLegendItemInput {
  tone: "hit" | "outside" | "miss" | "collide";
  label: string;
}

/** What the lesson can say about one value: who reaches it, from inside or outside the window, or nobody. */
const valueLine = (
  { hitAllTemplate, missTemplate, hitOutsideTemplate, hitTemplate }: FunctionKindNatConfiguration,
  value: NatValue
) => {
  const slots = { y: value.y, xs: join(value.preimage.xValues, ", ") };
  const whenEverything = () => fill(hitAllTemplate, slots);
  const whenMiss = () => fill(missTemplate, slots);
  const whenOutside = () => fill(hitOutsideTemplate, slots);
  const otherwiseHit = () => fill(hitTemplate, slots);
  return match(value)
    .with({ preimage: { isEverything: true } }, whenEverything)
    .with({ status: "miss" }, whenMiss)
    .with({ status: "outside" }, whenOutside)
    .otherwise(otherwiseHit);
};

export const FUNCTION_KIND_NATURAL_CARD = {
  rule: { display: true },
  windowRow: { className: prop.row({ tight: true }) },
  windowDetail: { className: prop.detail({ tone: "idle" }) },
  generalDetail: { className: prop.detail({ tone: "holds" }) },
} as const;

interface WindowVersusWholeProps {
  readonly configuration: FunctionKindNatConfiguration;
  readonly win: NatWindow;
  readonly functionCopy: FunctionKindNatFunctionCopy;
}

const renderLine = (line: string) => <RichLine key={line} text={line} />;

/** What the window shows, and what holds for all of ℕ. */
export function WindowVersusWhole({ configuration, win, functionCopy }: WindowVersusWholeProps) {
  const windowLines = compact([
    win.miss ? fill(configuration.windowMissNote, { y: win.miss.y }) : null,
    win.collide
      ? fill(configuration.windowCollideNote, {
          x: win.collide.inWindow[0],
          x2: win.collide.inWindow[1],
          y: win.collide.y,
        })
      : null,
  ]);
  const windowNotes =
    windowLines.length === 0 ? <RichLine text={configuration.windowCleanNote} /> : map(windowLines, renderLine);
  return (
    <div className={prop.layout()}>
      <LabelledRow
        className={FUNCTION_KIND_NATURAL_CARD.windowDetail.className}
        label={configuration.windowVerdictLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        {windowNotes}
      </LabelledRow>
      <LabelledRow
        className={FUNCTION_KIND_NATURAL_CARD.generalDetail.className}
        label={configuration.generalLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <RichLine text={functionCopy.verdict} />
      </LabelledRow>
    </div>
  );
}

interface WindowStripProps {
  readonly configuration: FunctionKindNatConfiguration;
  readonly picked: number | null;
  readonly win: NatWindow;
  readonly togglePicked: (y: number) => void;
}

const renderLegendItem = ({ tone, label }: RenderLegendItemInput) => (
  <LegendItem
    key={tone}
    className={functionKind.legendItem()}
    swatch={functionKind.legendDot({ tone })}
    label={label}
  />
);

/** The inputs and values inside the window. */
export function WindowStrip({ configuration, picked, win, togglePicked }: WindowStripProps) {
  const pickedValue = picked === null ? undefined : win.values[picked];
  const legend = [
    { tone: "hit" as const, label: configuration.legendHit },
    { tone: "outside" as const, label: configuration.legendOutside },
    { tone: "miss" as const, label: configuration.legendMiss },
    { tone: "collide" as const, label: configuration.legendCollide },
  ];
  const legendItems = map(legend, renderLegendItem);
  const pickedText = pickedValue ? valueLine(configuration, pickedValue) : configuration.pickValueHint;
  return (
    <div className={prop.graphFrame()}>
      <FunctionKindNaturalStrip
        win={win}
        inputsLabel={configuration.inputsLabel}
        valuesLabel={configuration.valuesLabel}
        picked={picked}
        onPick={togglePicked}
      />
      <div className={functionKind.legend()}>{legendItems}</div>
      <RichLine className={prop.graphHint()} text={pickedText} />
    </div>
  );
}
