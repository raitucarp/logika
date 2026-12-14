"use client";

import React from "react";
import { Dices, RotateCcw } from "lucide-react";
import { filter, join, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import type { CntHouse, CntTrapConfig } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { groupTex } from "./cnt-math";
import { allLists, hasHouse } from "./cnt-trap-math";
import type { useCntBench } from "./use-cnt-bench";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";

type Bench = ReturnType<typeof useCntBench>;

/**
 * Bang Jali's riddle (the problem of the section): give every possible guest list B ⊆ A its own house g(B).
 * D gathers each house that keeps a list it is not on; x = g(D) must be in D, and then a list B ≠ D is kept
 * by x too, so g is never injective.
 */
export function CntTrapPanel({ config, bench, houses }: { config: CntTrapConfig; bench: Bench; houses: CntHouse[] }) {
  const { n, keepers } = bench.state;
  const shorts = map(take(houses, n), "short");
  const listTex = (mask: number) => groupTex(shorts, map(range(n), (y) => hasHouse(mask, y)));
  const listPlain = (mask: number) => `{${join(filter(shorts, (_, y) => hasHouse(mask, y)), ", ")}}`;
  const { d, reasons, x, clash } = bench.trap;
  const dTex = listTex(d);
  const toneOf = (b: number) =>
    match(b)
      .with(d, () => "d" as const)
      .with(clash ?? -1, () => "clash" as const)
      .otherwise(() => "plain" as const);

  return (
    <div className={cnt.panel()}>
      <p className={lab.label()}><RichMathText text={config.hint} /></p>
      <div className={cnt.row()}>
        {map(config.sizes, (k) => (
          <button key={k} type="button" onClick={() => bench.setSize(k)} className={lab.toggle({ active: n === k, outlined: true })}>
            {fill(config.sizeLabel, { n: k })}
          </button>
        ))}
        <button type="button" onClick={bench.shuffle} className={lab.toggle({ outlined: true })}>
          <Dices className="mr-1 inline h-3.5 w-3.5" />{config.randomLabel}
        </button>
        {bench.hasExample && (
          <button type="button" onClick={() => bench.setSize(n)} className={lab.toggle({ outlined: true })}>
            <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.exampleLabel}
          </button>
        )}
      </div>
      <p className={cnt.step({ tone: "plain" })}><RichMathText text={fill(config.countLine, { lists: 2 ** n, n })} /></p>
      <div className={cnt.lists()}>
        {map(allLists(n), (b) => {
          const tone = toneOf(b);
          return (
            <label key={b} className={cnt.listCard({ tone })}>
              <span className="flex flex-wrap items-center justify-between gap-1">
                <RichMathText text={`$${listTex(b)}$`} />
                {tone !== "plain" && <span className={cnt.listTag({ tone })}>{tone === "d" ? config.dTag : config.clashTag}</span>}
              </span>
              <select
                aria-label={fill(config.keeperLabel, { list: listPlain(b) })}
                value={keepers[b]}
                onChange={(e) => bench.setKeeper(b, Number(e.target.value))}
                className={cnt.select()}
              >
                {map(take(houses, n), (h, i) => <option key={h.id} value={i}>{h.short} · {h.name}</option>)}
              </select>
            </label>
          );
        })}
      </div>
      <ol className="space-y-1.5">
        <li className={cnt.step({ tone: "gold" })}>
          <RichMathText text={fill(config.dLine, { d: dTex })} />
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs text-ink-soft">
            {map(reasons, (r) => <li key={r.x}><RichMathText text={fill(config.dReason, { x: shorts[r.x], list: listTex(r.list) })} /></li>)}
          </ul>
        </li>
        <li className={cnt.step({ tone: "plain" })}><RichMathText text={fill(config.xLine, { x: shorts[x], d: dTex })} /></li>
        <li className={cnt.step({ tone: "plain" })}><RichMathText text={fill(config.insideLine, { x: shorts[x], d: dTex })} /></li>
        {clash !== null && (
          <li className={cnt.step({ tone: "warn" })}><RichMathText text={fill(config.clashLine, { x: shorts[x], list: listTex(clash), d: dTex })} /></li>
        )}
      </ol>
      <p className={cnt.verdict({ ok: true })}><RichMathText text={config.conclusion} /></p>
    </div>
  );
}
