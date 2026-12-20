"use client";

import React, { useMemo } from "react";
import { Flame, Play, RotateCcw, Sparkles } from "lucide-react";
import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { RedBankConfig, RedNames } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { RedBank3D } from "./RedBank3D";
import { RedBankLedger } from "./RedBankLedger";
import { fill } from "./inv-math";
import { listTex, patternText } from "./red-math";
import { useRedBank } from "./use-red-bank";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { red } from "./ReductionLabs.styles";

const RED_BANK3_D_CARD = {
  plainStep: { className: red.step({ tone: "plain" }) },
  okVerdict: { className: red.verdict({ ok: true }) },
} as const;

interface FireButtonsProps {
  readonly state: ReturnType<typeof useRedBank>["state"];
  readonly count: number;
  readonly config: RedBankConfig;
  readonly bank: ReturnType<typeof useRedBank>;
}

/** Fire the rows one by one, all at once, or along the diagonal. */
function FireButtons({ state, count, config, bank }: FireButtonsProps) {
  const diagonalButtonClassName = lab.toggle({ active: state.recorded >= count, outlined: true });
  return (
    <div className={red.row()}>
      <LabAction
        icon={Flame}
        label={config.fireNextLabel}
        onClick={bank.fireNext}
        disabled={state.recorded >= count}
        className={lab.toggle({ active: state.recorded < count })}
      />
      <LabAction icon={Play} label={config.fireAllLabel} onClick={bank.fireAll} disabled={state.recorded >= count} />
      <LabAction
        icon={Sparkles}
        label={config.diagonalLabel}
        onClick={bank.playDiag}
        disabled={state.recorded < count}
        className={diagonalButtonClassName}
      />
      <LabAction icon={RotateCcw} label={config.resetLabel} onClick={bank.reset} />
    </div>
  );
}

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
    [count, config.boardRowLabel, config.boardDiagLabel],
  );
  const diagSet = listTex(
    filter(range(1, count + 1), (n) => diagBits[n - 1] === 1),
    true,
  );
  const last = state.recorded - 1;
  const status = match(state)
    .with({ isDiagonalShown: true }, () => fill(config.diagonalLine, { pattern: patternText(diagBits), set: diagSet }))
    .when(
      ({ recorded }) => recorded === 0,
      () => config.idleLine,
    )
    .when(
      ({ recorded }) => recorded >= count,
      () => config.readyLine,
    )
    .otherwise(() => fill(config.rowLine, { k: last + 1, name: bank.presets[last]?.name ?? "", pattern: patternText(rows[last] ?? []) }));
  const played = state.isDiagonalShown ? diagBits : rows[last];
  const tag =
    state.picked === null || !played
      ? null
      : fill(played[state.picked - 1] === 1 ? config.pickedFire : config.pickedSilent, {
          row: labels[state.isDiagonalShown ? count : last],
        });

  const pickedTag = tag === null ? null : `${config.pickedPrefix} ${state.picked} · ${tag}`;
  const diagClassName = red.step({ tone: state.isDiagonalShown ? "ok" : "fire" });
  const differItems = map(range(1, count + 1), (k) => {
    const differText = fill(config.differLine, { k, a: rows[k - 1]?.[k - 1] ?? 0, b: diagBits[k - 1] ?? 0 });
    return (
      <li key={k} {...RED_BANK3_D_CARD.plainStep}>
        <RichMathText text={differText} />
      </li>
    );
  });
  const differList = state.isDiagonalShown ? <ul className={LAB_STACKS.closest}>{differItems}</ul> : null;
  const conclusionLine = state.isDiagonalShown ? (
    <RichLine className={RED_BANK3_D_CARD.okVerdict.className} text={config.conclusion} />
  ) : null;

  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <FireButtons state={state} count={count} config={config} bank={bank} />

      <RedBank3D view={bank.view} labels={labels} hint={config.stageHint} tag={pickedTag} onPick={bank.pick} />

      <div className={red.layout()}>
        <RedBankLedger
          config={config}
          names={names}
          presets={bank.presets}
          rows={rows}
          diagBits={diagBits}
          recorded={state.recorded}
          isDiagonalShown={state.isDiagonalShown}
          onRow={bank.setRow}
        />
        <div className={red.panel()}>
          <RichLine className={diagClassName} text={status} />
          {differList}
          {conclusionLine}
        </div>
      </div>
    </LabCard>
  );
}
