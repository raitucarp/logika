"use client";

import React from "react";
import { map, take } from "lodash-es";
import type { CountHouse, CountTrapConfiguration } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inverse-math-text";
import { type TrapReason } from "./count-trap-math";
import type { useCountBench } from "./use-count-bench";
import { LAB_STACKS } from "./lab-looks";
import { count } from "./CantorLabs.styles";

export type Bench = ReturnType<typeof useCountBench>;

export const COUNT_TRAP_PANEL = {
  listRow: { className: "flex flex-wrap items-center justify-between gap-1" },
  warnStep: { className: count.step({ tone: "warn" }) },
  plainStep: { className: count.step({ tone: "plain" }) },
  goldStep: { className: count.step({ tone: "gold" }) },
  reasonList: { className: "mt-1 list-disc space-y-0.5 pl-5 text-xs text-ink-soft" },
  okVerdict: { className: count.verdict({ ok: true }) },
} as const;

interface TrapReasonsProps {
  readonly reasons: TrapReason[];
  readonly configuration: CountTrapConfiguration;
  readonly shorts: string[];
  readonly listTex: (mask: number) => string;
  readonly clash: number | null;
  readonly x: number;
  readonly diagonalList: number;
}

/** The steps that lead from a full list to the clash. */
export function TrapReasons({ reasons, configuration, shorts, listTex, clash, x, diagonalList }: TrapReasonsProps) {
  const diagonalTex = listTex(diagonalList);
  const renderReasonItem = ({ x, list }: TrapReason) => (
    <li key={x}>
      <RichMathText text={fill(configuration.trapSetReason, { x: shorts[x], list: listTex(list) })} />
    </li>
  );
  const reasonItems = map(reasons, renderReasonItem);
  const clashItem =
    clash !== null ? (
      <li {...COUNT_TRAP_PANEL.warnStep}>
        <RichMathText text={fill(configuration.clashLine, { x: shorts[x], list: listTex(clash), d: diagonalTex })} />
      </li>
    ) : null;
  return (
    <ol className={LAB_STACKS.close}>
      <li {...COUNT_TRAP_PANEL.goldStep}>
        <RichMathText text={fill(configuration.trapSetLine, { d: diagonalTex })} />
        <ul {...COUNT_TRAP_PANEL.reasonList}>{reasonItems}</ul>
      </li>
      <li {...COUNT_TRAP_PANEL.plainStep}>
        <RichMathText text={fill(configuration.xLine, { x: shorts[x], d: diagonalTex })} />
      </li>
      <li {...COUNT_TRAP_PANEL.plainStep}>
        <RichMathText text={fill(configuration.insideLine, { x: shorts[x], d: diagonalTex })} />
      </li>
      {clashItem}
    </ol>
  );
}

interface ListCardProps {
  readonly toneOf: (listMask: number) => "d" | "clash" | "plain";
  readonly listMask: number;
  readonly configuration: CountTrapConfiguration;
  readonly bench: Bench;
  readonly houses: CountHouse[];
  readonly houseCount: number;
  readonly listTex: (mask: number) => string;
  readonly listPlain: (mask: number) => string;
  readonly keepers: number[];
}

/** One list of the trap, with its own index marked. */
export function ListCard({
  toneOf,
  listMask,
  configuration,
  bench,
  houses,
  houseCount,
  listTex,
  listPlain,
  keepers,
}: ListCardProps) {
  const tone = toneOf(listMask);
  const listTagText = tone === "d" ? configuration.trapSetTag : configuration.clashTag;
  const listTag = tone !== "plain" ? <span className={count.listTag({ tone })}>{listTagText}</span> : null;
  const changeKeeper = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) =>
    bench.setKeeper(listMask, Number(target.value));
  const renderHouseOption = ({ id, short, name }: CountHouse, index: number) => (
    <option key={id} value={index}>
      {short} · {name}
    </option>
  );
  const houseOptions = map(take(houses, houseCount), renderHouseOption);
  const listText = `$${listTex(listMask)}$`;
  return (
    <label className={count.listCard({ tone })}>
      <span {...COUNT_TRAP_PANEL.listRow}>
        <RichMathText text={listText} />
        {listTag}
      </span>
      <select
        aria-label={fill(configuration.keeperLabel, { list: listPlain(listMask) })}
        value={keepers[listMask]}
        onChange={changeKeeper}
        className={count.select()}
      >
        {houseOptions}
      </select>
    </label>
  );
}
