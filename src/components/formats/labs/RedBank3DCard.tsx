"use client";

import React, { useMemo } from "react";
import { Flame, Play, RotateCcw, Sparkles } from "lucide-react";
import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { RedBankConfig, RedNames } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RedBank3D } from "./RedBank3D";
import { RedBankLedger } from "./RedBankLedger";
import { fill } from "./inv-math";
import { listTex, patternText } from "./red-math";
import { useRedBank } from "./use-red-bank";
import { lab } from "./lab.styles";
import { red } from "./ReductionLabs.styles";

/**
 * Lab 3 · the Kapuas bank in 3D: Iman's supposed list Z₁, Z₂, … of all sets is fired row by row as the
 * patterns f(Z₁), f(Z₂), …; Kak Ros records them, and the diagonal pattern (n fires iff n ∉ Zₙ) differs
 * from every row, so no list of sets can be complete.
 */
export function RedBank3DCard({ config, names }: { readonly config: RedBankConfig; readonly names: RedNames }) {
  const bank = useRedBank(config, names);
  const { state, count, rows, diagBits } = bank;
  const labels = useMemo(
    () => [...map(range(1, count + 1), (k) => fill(config.boardRowLabel, { k })), config.boardDiagLabel],
    [count, config.boardRowLabel, config.boardDiagLabel]
  );
  const diagSet = listTex(filter(range(1, count + 1), (n) => diagBits[n - 1] === 1), true);
  const last = state.recorded - 1;
  const status = match(state)
    .with({ isDiagonalShown: true }, () => fill(config.diagonalLine, { pattern: patternText(diagBits), set: diagSet }))
    .when(({ recorded }) => recorded === 0, () => config.idleLine)
    .when(({ recorded }) => recorded >= count, () => config.readyLine)
    .otherwise(() => fill(config.rowLine, { k: last + 1, name: bank.presets[last]?.name ?? "", pattern: patternText(rows[last] ?? []) }));
  const played = state.isDiagonalShown ? diagBits : rows[last];
  const tag =
    state.picked === null || !played
      ? null
      : fill(played[state.picked - 1] === 1 ? config.pickedFire : config.pickedSilent, { row: labels[state.isDiagonalShown ? count : last] });

  const pickedTag = tag === null ? null : `${config.pickedPrefix} ${state.picked} · ${tag}`;
  const diagClassName = red.step({ tone: state.isDiagonalShown ? "ok" : "fire" });
  const differItems = map(range(1, count + 1), (k) => (
    <li key={k} className={red.step({ tone: "plain" })}>
      <RichMathText text={fill(config.differLine, { k, a: rows[k - 1]?.[k - 1] ?? 0, b: diagBits[k - 1] ?? 0 })} />
    </li>
  ));
  const differList = state.isDiagonalShown ? (
    <ul className="space-y-1">
      {differItems}
    </ul>
  ) : null;
  const conclusionLine = state.isDiagonalShown ? <p className={red.verdict({ ok: true })}><RichMathText text={config.conclusion} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={red.row()}>
        <button type="button" onClick={bank.fireNext} disabled={state.recorded >= count} className={lab.toggle({ active: state.recorded < count })}>
          <Flame className="mr-1 inline h-3.5 w-3.5" />{config.fireNextLabel}
        </button>
        <button type="button" onClick={bank.fireAll} disabled={state.recorded >= count} className={lab.toggle({ outlined: true })}>
          <Play className="mr-1 inline h-3.5 w-3.5" />{config.fireAllLabel}
        </button>
        <button type="button" onClick={bank.playDiag} disabled={state.recorded < count} className={lab.toggle({ active: state.recorded >= count, outlined: true })}>
          <Sparkles className="mr-1 inline h-3.5 w-3.5" />{config.diagonalLabel}
        </button>
        <button type="button" onClick={bank.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <RedBank3D view={bank.view} labels={labels} hint={config.stageHint} tag={pickedTag} onPick={bank.pick} />

      <div className={red.layout()}>
        <RedBankLedger config={config} names={names} presets={bank.presets} rows={rows} diagBits={diagBits} recorded={state.recorded} isDiagonalShown={state.isDiagonalShown} onRow={bank.setRow} />
        <div className={red.panel()}>
          <p className={diagClassName}><RichMathText text={status} /></p>
          {differList}
          {conclusionLine}
        </div>
      </div>
    </section>
  );
}
