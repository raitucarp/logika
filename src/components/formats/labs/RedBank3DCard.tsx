"use client";

import { useMemo } from "react";
import { constant, filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { RedBankConfiguration, RedNames } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { RedBank3D } from "./RedBank3D";
import { RedBankLedger } from "./RedBankLedger";
import { fill } from "./inverse-math-text";
import { listTex, patternText } from "./red-math";
import { useRedBank } from "./use-red-bank";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { red } from "./ReductionLabs.styles";
import type { BankState } from "./use-red-bank";
import { FireButtons } from "./red-bank-fire-buttons";

const RED_BANK_3D_CARD = {
  plainStep: { className: red.step({ tone: "plain" }) },
  okVerdict: { className: red.verdict({ ok: true }) },
} as const;

const isRecordedOfZero = ({ recorded }: BankState) => recorded === 0;

interface RedBank3DCardProps {
  readonly configuration: RedBankConfiguration;
  readonly names: RedNames;
}

/**
 * Lab 3 · the Kapuas bank in 3D: Iman's supposed list Z₁, Z₂, … of all sets is fired row by row as the
 * patterns f(Z₁), f(Z₂), …; Kak Ros records them, and the diagonal pattern (n fires iff n ∉ Zₙ) differs
 * from every row, so no list of sets can be complete.
 */
export function RedBank3DCard({ configuration, names }: RedBank3DCardProps) {
  const bank = useRedBank(configuration, names);
  const { state, count, rows, otherDiagonalBits } = bank;
  const labels = useMemo(() => {
    const fillIndex = (index: number) => fill(configuration.boardRowLabel, { k: index });
    return [...map(range(1, count + 1), fillIndex), configuration.boardDiagonalLabel];
  }, [count, configuration.boardRowLabel, configuration.boardDiagonalLabel]);
  const isInDiagonalSet = (index: number) => otherDiagonalBits[index - 1] === 1;
  const diagonalSet = listTex(filter(range(1, count + 1), isInDiagonalSet), true);
  const last = state.recorded - 1;
  const whenDiagonalShown = () =>
    fill(configuration.diagonalLine, { pattern: patternText(otherDiagonalBits), set: diagonalSet });
  const isRecordedAboveCount = ({ recorded }: BankState) => recorded >= count;
  const otherwiseStatus = () =>
    fill(configuration.rowLine, {
      k: last + 1,
      name: bank.presets[last]?.name ?? "",
      pattern: patternText(rows[last] ?? []),
    });
  const status = match(state)
    .with({ isDiagonalShown: true }, whenDiagonalShown)
    .when(isRecordedOfZero, constant(configuration.idleLine))
    .when(isRecordedAboveCount, constant(configuration.readyLine))
    .otherwise(otherwiseStatus);
  const played = state.isDiagonalShown ? otherDiagonalBits : rows[last];
  const tag =
    state.picked === null || !played
      ? null
      : fill(played[state.picked - 1] === 1 ? configuration.pickedFire : configuration.pickedSilent, {
          row: labels[state.isDiagonalShown ? count : last],
        });

  const pickedTag = tag === null ? null : `${configuration.pickedPrefix} ${state.picked} · ${tag}`;
  const diagonalClassName = red.step({ tone: state.isDiagonalShown ? "ok" : "fire" });
  const renderDifferItem = (index: number) => {
    const differText = fill(configuration.differLine, {
      k: index,
      a: rows[index - 1]?.[index - 1] ?? 0,
      b: otherDiagonalBits[index - 1] ?? 0,
    });
    return (
      <li key={index} {...RED_BANK_3D_CARD.plainStep}>
        <RichMathText text={differText} />
      </li>
    );
  };
  const differItems = map(range(1, count + 1), renderDifferItem);
  const differList = state.isDiagonalShown ? <ul className={LAB_STACKS.closest}>{differItems}</ul> : null;
  const conclusionLine = state.isDiagonalShown ? (
    <RichLine className={RED_BANK_3D_CARD.okVerdict.className} text={configuration.conclusion} />
  ) : null;

  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <FireButtons state={state} count={count} configuration={configuration} bank={bank} />

      <RedBank3D view={bank.view} labels={labels} hint={configuration.stageHint} tag={pickedTag} onPick={bank.pick} />

      <div className={red.layout()}>
        <RedBankLedger
          configuration={configuration}
          names={names}
          presets={bank.presets}
          rows={rows}
          diagonalBits={otherDiagonalBits}
          recorded={state.recorded}
          isDiagonalShown={state.isDiagonalShown}
          onRow={bank.setRow}
        />
        <div className={red.panel()}>
          <RichLine className={diagonalClassName} text={status} />
          {differList}
          {conclusionLine}
        </div>
      </div>
    </LabCard>
  );
}
