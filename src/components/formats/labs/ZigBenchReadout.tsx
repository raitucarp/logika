"use client";

import React from "react";
import { filter, size as count } from "lodash-es";
import { match, P } from "ts-pattern";
import type { ZigBenchConfiguration, ZigOrderCopy } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fillSlots, numberIn, panSlots, reachOf, type Pan } from "./zig-math";
import { zig } from "./ZigzagLabs.styles";

interface ZigBenchReadoutProps {
  readonly configuration: ZigBenchConfiguration;
  readonly order: ZigOrderCopy;
  readonly walk: Pan[];
  readonly pick: Pan;
}

/** What the bench says: the fate of the chosen pan under this order, how far the rake got, and the order's verdict. */
export function ZigBenchReadout({ configuration, order, walk, pick }: ZigBenchReadoutProps) {
  const steps = walk.length;
  const tallyNumber = numberIn(order.id, pick);
  const whenNeverReached = () => ({
    tone: "never" as const,
    line: fillSlots(configuration.neverTemplate, panSlots(pick)),
  });
  const whenSteps = (reachedNumber: number) => ({
    tone: "good" as const,
    line: fillSlots(configuration.reachedTemplate, { ...panSlots(pick), k: reachedNumber }),
  });
  const otherwiseFate = (laterNumber: number) => ({
    tone: "wait" as const,
    line: fillSlots(configuration.laterTemplate, { ...panSlots(pick), k: laterNumber, more: laterNumber - steps + 1 }),
  });
  const fate = match(tallyNumber)
    .with(P.nullish, whenNeverReached)
    .with(P.number.lt(steps), whenSteps)
    .otherwise(otherwiseFate);
  const reach = reachOf(order.id, steps);
  const isRowAboveSizeOrColumnAboveSize = ({ row, column }: Pan) =>
    row >= configuration.size || column >= configuration.size;
  const off = count(filter(walk, isRowAboveSizeOrColumnAboveSize));

  const offGridLine = off > 0 ? <RichLine text={fillSlots(configuration.offGridTemplate, { count: off })} /> : null;
  const verdictClassName = zig.verdict({ tone: order.enumerates ? "good" : "never" });
  return (
    <div className={zig.panel()}>
      <div className={zig.verdict({ tone: fate.tone })}>
        <RichMathText text={fate.line} />
      </div>
      <div className={zig.readout()}>
        <RichLine text={fillSlots(configuration.reachTemplate, { k: steps, ...reach })} />
        {offGridLine}
      </div>
      <div className={verdictClassName}>
        <RichMathText text={order.verdict} />
      </div>
    </div>
  );
}
