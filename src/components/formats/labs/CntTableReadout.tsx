"use client";

import React from "react";
import { map, range } from "lodash-es";
import type { CntTableConfig } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { differences, groupTex, placesTex, type Grid, type Members } from "./cnt-math";
import { cnt } from "./CantorLabs.styles";

interface CntTableReadoutProps {
  readonly config: CntTableConfig;
  readonly shorts: string[];
  readonly grid: Grid;
  readonly bar: Members;
  readonly built: number;
  readonly compare: number | null;
  readonly held: number;
  readonly isSelfListed: boolean;
}

const CNT_TABLE_READOUT = {
  okStep: { className: cnt.step({ tone: "ok" }) },
  goldStep: { className: cnt.step({ tone: "gold" }) },
  warnStep: { className: cnt.step({ tone: "warn" }) },
  okVerdict: { className: cnt.verdict({ ok: true }) },
} as const;

/** What the sheet says: each decided house of the list nobody holds, the finished list, a compared row, and the count 2ⁿ against n. */
export function CntTableReadout({ config, shorts, grid, bar, built, compare, held, isSelfListed }: CntTableReadoutProps) {
  const n = grid.length;
  const isDone = built >= n;
  const lists = 2 ** n;
  const barTex = groupTex(shorts, bar);
  const counts = [
    { num: n, tone: "ink" as const, label: config.countLabels.houses },
    { num: held, tone: "gold" as const, label: config.countLabels.held },
    { num: lists, tone: "warn" as const, label: config.countLabels.possible },
  ];
  const countCards = map(counts, ({ label, tone, num }) => (
    <div key={label} className={cnt.count()}>
      <span className={cnt.countNum({ tone })}>{num}</span>
      <span className={cnt.countLabel()}>
        <RichMathText text={label} />
      </span>
    </div>
  ));
  const selfNote = isSelfListed ? <RichLine className={CNT_TABLE_READOUT.okStep.className} text={config.selfNote} /> : null;
  const stepItems = map(range(Math.min(built, n)), (y) => {
    const stepClassName = cnt.step({ tone: bar[y] ? "warn" : "plain" });
    const stepText = fill(bar[y] ? config.outsiderStep : config.memberStep, { x: shorts[y] });
    return (
      <li key={y} className={stepClassName}>
        <RichMathText text={stepText} />
      </li>
    );
  });
  const buildBody =
    built === 0 ? <RichLine className={cnt.note()} text={config.buildHint} /> : <ul className={cnt.steps()}>{stepItems}</ul>;
  const builtLine = isDone ? (
    <RichLine className={CNT_TABLE_READOUT.goldStep.className} text={fill(config.builtLine, { bar: barTex, free: lists - held })} />
  ) : null;
  const compareHint = isDone && compare === null ? <RichLine className={cnt.note()} text={config.compareHint} /> : null;
  const differLine =
    isDone && compare !== null ? (
      <RichLine
        className={CNT_TABLE_READOUT.warnStep.className}
        text={fill(config.differLine, {
          x: shorts[compare],
          list: groupTex(shorts, grid[compare]),
          bar: barTex,
          places: placesTex(shorts, differences(grid, compare, bar)),
        })}
      />
    ) : null;
  const conclusionLine = isDone ? <RichLine className={CNT_TABLE_READOUT.okVerdict.className} text={config.conclusion} /> : null;
  return (
    <div className={cnt.panel()}>
      <div className={cnt.counter()}>{countCards}</div>
      {selfNote}
      {buildBody}
      {builtLine}
      {compareHint}
      {differLine}
      {conclusionLine}
    </div>
  );
}
