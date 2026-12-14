"use client";

import React from "react";
import { filter, size as count } from "lodash-es";
import { match, P } from "ts-pattern";
import type { ZigBenchConfig, ZigOrderCopy } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { fillSlots, numberIn, reachOf, type Pan } from "./zig-math";
import { zig } from "./ZigzagLabs.styles";

interface ZigBenchReadoutProps {
  config: ZigBenchConfig;
  order: ZigOrderCopy;
  walk: Pan[];
  pick: Pan;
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
  const off = count(filter(walk, (p) => p.n >= config.size || p.m >= config.size));

  return (
    <div className={zig.panel()}>
      <div className={zig.verdict({ tone: fate.tone })}><RichMathText text={fate.line} /></div>
      <div className={zig.readout()}>
        <p><RichMathText text={fillSlots(config.reachTemplate, { k: steps, ...reach })} /></p>
        {off > 0 && <p><RichMathText text={fillSlots(config.offGridTemplate, { count: off })} /></p>}
      </div>
      <div className={zig.verdict({ tone: order.enumerates ? "good" : "never" })}><RichMathText text={order.verdict} /></div>
    </div>
  );
}
