"use client";

import React from "react";
import { compact, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FnkNatConfig } from "@/data/schema/function-kinds-lab";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { FnkNaturalStrip } from "./FnkNaturalStrip";
import { type NatValue, type NatWindow } from "./fnk-nat-math";
import { fill } from "./fnk-kind-math";
import { LAB_LOOKS } from "./lab-looks";
import { prop } from "./PropertiesLabs.styles";
import { fnk } from "./FunctionKindsLabs.styles";
import type { FnkNatFunctionCopy } from "@/data/schema/function-kinds-lab-nat";

/** What the lesson can say about one value: who reaches it, from inside or outside the window, or nobody. */
const valueLine = ({ hitAllTemplate, missTemplate, hitOutsideTemplate, hitTemplate }: FnkNatConfig, v: NatValue) => {
  const slots = { y: v.y, xs: join(v.preimage.xs, ", ") };
  return match(v)
    .with({ preimage: { isEverything: true } }, () => fill(hitAllTemplate, slots))
    .with({ status: "miss" }, () => fill(missTemplate, slots))
    .with({ status: "outside" }, () => fill(hitOutsideTemplate, slots))
    .otherwise(() => fill(hitTemplate, slots));
};

export const FNK_NATURAL_CARD = {
  rule: { display: true },
  windowRow: { className: prop.row({ tight: true }) },
  windowDetail: { className: prop.detail({ tone: "idle" }) },
  generalDetail: { className: prop.detail({ tone: "holds" }) },
} as const;

interface WindowVersusWholeProps {
  readonly config: FnkNatConfig;
  readonly win: NatWindow;
  readonly fn: FnkNatFunctionCopy;
}

/** What the window shows, and what holds for all of ℕ. */
export function WindowVersusWhole({ config, win, fn }: WindowVersusWholeProps) {
  const windowLines = compact([
    win.miss ? fill(config.windowMissNote, { y: win.miss.y }) : null,
    win.collide ? fill(config.windowCollideNote, { x: win.collide.inWindow[0], x2: win.collide.inWindow[1], y: win.collide.y }) : null,
  ]);
  const windowNotes =
    windowLines.length === 0 ? <RichLine text={config.windowCleanNote} /> : map(windowLines, (line) => <RichLine key={line} text={line} />);
  return (
    <div className={prop.layout()}>
      <LabelledRow
        className={FNK_NATURAL_CARD.windowDetail.className}
        label={config.windowVerdictLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        {windowNotes}
      </LabelledRow>
      <LabelledRow
        className={FNK_NATURAL_CARD.generalDetail.className}
        label={config.generalLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <RichLine text={fn.verdict} />
      </LabelledRow>
    </div>
  );
}

interface WindowStripProps {
  readonly config: FnkNatConfig;
  readonly picked: number | null;
  readonly win: NatWindow;
  readonly togglePicked: (y: number) => void;
}

/** The inputs and values inside the window. */
export function WindowStrip({ config, picked, win, togglePicked }: WindowStripProps) {
  const pickedValue = picked === null ? undefined : win.values[picked];
  const legend = [
    { tone: "hit" as const, label: config.legendHit },
    { tone: "outside" as const, label: config.legendOutside },
    { tone: "miss" as const, label: config.legendMiss },
    { tone: "collide" as const, label: config.legendCollide },
  ];
  const legendItems = map(legend, ({ tone, label }) => (
    <LegendItem key={tone} className={fnk.legendItem()} swatch={fnk.legendDot({ tone })} label={label} />
  ));
  const pickedText = pickedValue ? valueLine(config, pickedValue) : config.pickValueHint;
  return (
    <div className={prop.graphFrame()}>
      <FnkNaturalStrip win={win} inputsLabel={config.inputsLabel} valuesLabel={config.valuesLabel} picked={picked} onPick={togglePicked} />
      <div className={fnk.legend()}>{legendItems}</div>
      <RichLine className={prop.graphHint()} text={pickedText} />
    </div>
  );
}
