"use client";

import React from "react";
import { filter, size as count } from "lodash-es";
import { match, P } from "ts-pattern";
import type { ZigBenchConfig, ZigOrderCopy } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fillSlots, numberIn, reachOf, type Pan } from "./zig-math";
import { zig } from "./ZigzagLabs.styles";

interface ZigBenchReadoutProps {
  readonly config: ZigBenchConfig;
  readonly order: ZigOrderCopy;
  readonly walk: Pan[];
  readonly pick: Pan;
}

/** What the bench says: the fate of the chosen pan under this order, how far the rake got, and the order's verdict. */
export function ZigBenchReadout({ config, order, walk, pick }: ZigBenchReadoutProps) {
  const steps = walk.length;
  const k = numberIn(order.id, pick);
  const fate = match(k)
    .with(P.nullish, () => ({ tone: "never" as const, line: fillSlots(config.neverTemplate, { ...pick }) }))
    .with(P.number.lt(steps), (v) => ({ tone: "good" as const, line: fillSlots(config.reachedTemplate, { ...pick, k: v }) }))
    .otherwise((v) => ({ tone: "wait" as const, line: fillSlots(config.laterTemplate, { ...pick, k: v, more: v - steps + 1 }) }));
  const reach = reachOf(order.id, steps);
  const off = count(filter(walk, ({ n, m }) => n >= config.size || m >= config.size));

  const offGridLine = off > 0 ? <RichLine text={fillSlots(config.offGridTemplate, { count: off })} /> : null;
  const verdictClassName = zig.verdict({ tone: order.enumerates ? "good" : "never" });
  return (
    <div className={zig.panel()}>
      <div className={zig.verdict({ tone: fate.tone })}>
        <RichMathText text={fate.line} />
      </div>
      <div className={zig.readout()}>
        <RichLine text={fillSlots(config.reachTemplate, { k: steps, ...reach })} />
        {offGridLine}
      </div>
      <div className={verdictClassName}>
        <RichMathText text={order.verdict} />
      </div>
    </div>
  );
}
