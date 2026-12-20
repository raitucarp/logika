"use client";

import React from "react";
import { map, range } from "lodash-es";
import type { CountTableConfiguration } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { differences, groupTex, placesTex, type Grid, type Members } from "./count-math";
import { count } from "./CantorLabs.styles";

interface RenderCountInput {
  label: string;
  tone: "gold" | "ink" | "warn";
  number: number;
}

interface CountTableReadoutProps {
  readonly configuration: CountTableConfiguration;
  readonly shorts: string[];
  readonly grid: Grid;
  readonly bar: Members;
  readonly built: number;
  readonly compare: number | null;
  readonly held: number;
  readonly isSelfListed: boolean;
}

const COUNT_TABLE_READOUT = {
  okStep: { className: count.step({ tone: "ok" }) },
  goldStep: { className: count.step({ tone: "gold" }) },
  warnStep: { className: count.step({ tone: "warn" }) },
  okVerdict: { className: count.verdict({ ok: true }) },
} as const;

const renderCount = ({ label, tone, number }: RenderCountInput) => (
  <div key={label} className={count.count()}>
    <span className={count.countNumber({ tone })}>{number}</span>
    <span className={count.countLabel()}>
      <RichMathText text={label} />
    </span>
  </div>
);

/** What the sheet says: each decided house of the list nobody holds, the finished list, a compared row, and the count 2ⁿ against n. */
export function CountTableReadout({
  configuration,
  shorts,
  grid,
  bar,
  built,
  compare,
  held,
  isSelfListed,
}: CountTableReadoutProps) {
  const length = grid.length;
  const isDone = built >= length;
  const lists = 2 ** length;
  const barTex = groupTex(shorts, bar);
  const counts = [
    { number: length, tone: "ink" as const, label: configuration.countLabels.houses },
    { number: held, tone: "gold" as const, label: configuration.countLabels.held },
    { number: lists, tone: "warn" as const, label: configuration.countLabels.possible },
  ];
  const countCards = map(counts, renderCount);
  const selfNote = isSelfListed ? (
    <RichLine className={COUNT_TABLE_READOUT.okStep.className} text={configuration.selfNote} />
  ) : null;
  const renderStepItem = (y: number) => {
    const stepClassName = count.step({ tone: bar[y] ? "warn" : "plain" });
    const stepText = fill(bar[y] ? configuration.outsiderStep : configuration.memberStep, { x: shorts[y] });
    return (
      <li key={y} className={stepClassName}>
        <RichMathText text={stepText} />
      </li>
    );
  };
  const stepItems = map(range(Math.min(built, length)), renderStepItem);
  const buildBody =
    built === 0 ? (
      <RichLine className={count.note()} text={configuration.buildHint} />
    ) : (
      <ul className={count.steps()}>{stepItems}</ul>
    );
  const builtLine = isDone ? (
    <RichLine
      className={COUNT_TABLE_READOUT.goldStep.className}
      text={fill(configuration.builtLine, { bar: barTex, free: lists - held })}
    />
  ) : null;
  const compareHint =
    isDone && compare === null ? <RichLine className={count.note()} text={configuration.compareHint} /> : null;
  const differLine =
    isDone && compare !== null ? (
      <RichLine
        className={COUNT_TABLE_READOUT.warnStep.className}
        text={fill(configuration.differLine, {
          x: shorts[compare],
          list: groupTex(shorts, grid[compare]),
          bar: barTex,
          places: placesTex(shorts, differences(grid, compare, bar)),
        })}
      />
    ) : null;
  const conclusionLine = isDone ? (
    <RichLine className={COUNT_TABLE_READOUT.okVerdict.className} text={configuration.conclusion} />
  ) : null;
  return (
    <div className={count.panel()}>
      <div className={count.counter()}>{countCards}</div>
      {selfNote}
      {buildBody}
      {builtLine}
      {compareHint}
      {differLine}
      {conclusionLine}
    </div>
  );
}
