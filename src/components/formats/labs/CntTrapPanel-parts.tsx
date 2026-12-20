"use client";

import React from "react";
import { map, take } from "lodash-es";
import type { CntHouse, CntTrapConfig } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { type TrapReason } from "./cnt-trap-math";
import type { useCntBench } from "./use-cnt-bench";
import { LAB_STACKS } from "./lab-looks";
import { cnt } from "./CantorLabs.styles";

export type Bench = ReturnType<typeof useCntBench>;

export const CNT_TRAP_PANEL = {
  listRow: { className: "flex flex-wrap items-center justify-between gap-1" },
  warnStep: { className: cnt.step({ tone: "warn" }) },
  plainStep: { className: cnt.step({ tone: "plain" }) },
  goldStep: { className: cnt.step({ tone: "gold" }) },
  reasonList: { className: "mt-1 list-disc space-y-0.5 pl-5 text-xs text-ink-soft" },
  okVerdict: { className: cnt.verdict({ ok: true }) },
} as const;

interface TrapReasonsProps {
  readonly reasons: TrapReason[];
  readonly config: CntTrapConfig;
  readonly shorts: string[];
  readonly listTex: (mask: number) => string;
  readonly clash: number | null;
  readonly x: number;
  readonly d: number;
}

/** The steps that lead from a full list to the clash. */
export function TrapReasons({ reasons, config, shorts, listTex, clash, x, d }: TrapReasonsProps) {
  const dTex = listTex(d);
  const reasonItems = map(reasons, ({ x, list }) => (
    <li key={x}>
      <RichMathText text={fill(config.dReason, { x: shorts[x], list: listTex(list) })} />
    </li>
  ));
  const clashItem =
    clash !== null ? (
      <li {...CNT_TRAP_PANEL.warnStep}>
        <RichMathText text={fill(config.clashLine, { x: shorts[x], list: listTex(clash), d: dTex })} />
      </li>
    ) : null;
  return (
    <ol className={LAB_STACKS.close}>
      <li {...CNT_TRAP_PANEL.goldStep}>
        <RichMathText text={fill(config.dLine, { d: dTex })} />
        <ul {...CNT_TRAP_PANEL.reasonList}>{reasonItems}</ul>
      </li>
      <li {...CNT_TRAP_PANEL.plainStep}>
        <RichMathText text={fill(config.xLine, { x: shorts[x], d: dTex })} />
      </li>
      <li {...CNT_TRAP_PANEL.plainStep}>
        <RichMathText text={fill(config.insideLine, { x: shorts[x], d: dTex })} />
      </li>
      {clashItem}
    </ol>
  );
}

interface ListCardProps {
  readonly toneOf: (b: number) => "d" | "clash" | "plain";
  readonly b: number;
  readonly config: CntTrapConfig;
  readonly bench: Bench;
  readonly houses: CntHouse[];
  readonly n: number;
  readonly listTex: (mask: number) => string;
  readonly listPlain: (mask: number) => string;
  readonly keepers: number[];
}

/** One list of the trap, with its own index marked. */
export function ListCard({ toneOf, b, config, bench, houses, n, listTex, listPlain, keepers }: ListCardProps) {
  const tone = toneOf(b);
  const listTagText = tone === "d" ? config.dTag : config.clashTag;
  const listTag = tone !== "plain" ? <span className={cnt.listTag({ tone })}>{listTagText}</span> : null;
  const changeKeeper = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => bench.setKeeper(b, Number(target.value));
  const houseOptions = map(take(houses, n), ({ id, short, name }, i) => (
    <option key={id} value={i}>
      {short} · {name}
    </option>
  ));
  const listText = `$${listTex(b)}$`;
  return (
    <label className={cnt.listCard({ tone })}>
      <span {...CNT_TRAP_PANEL.listRow}>
        <RichMathText text={listText} />
        {listTag}
      </span>
      <select
        aria-label={fill(config.keeperLabel, { list: listPlain(b) })}
        value={keepers[b]}
        onChange={changeKeeper}
        className={cnt.select()}
      >
        {houseOptions}
      </select>
    </label>
  );
}
