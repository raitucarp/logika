"use client";

import React from "react";
import { map, range } from "lodash-es";
import type { CntTableConfig } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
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
      <span className={cnt.countLabel()}><RichMathText text={label} /></span>
    </div>
  ));
  const selfNote = isSelfListed ? <p className={cnt.step({ tone: "ok" })}><RichMathText text={config.selfNote} /></p> : null;
  const stepItems = map(range(Math.min(built, n)), (y) => {
    const stepClassName = cnt.step({ tone: bar[y] ? "warn" : "plain" });
    const stepText = fill(bar[y] ? config.outsiderStep : config.memberStep, { x: shorts[y] });
    return (
      <li key={y} className={stepClassName}>
        <RichMathText text={stepText} />
      </li>
    );
  });
  const buildBody = built === 0 ? (
    <p className={cnt.note()}><RichMathText text={config.buildHint} /></p>
  ) : (
    <ul className={cnt.steps()}>
      {stepItems}
    </ul>
  );
  const builtLine = isDone ? <p className={cnt.step({ tone: "gold" })}><RichMathText text={fill(config.builtLine, { bar: barTex, free: lists - held })} /></p> : null;
  const compareHint = isDone && compare === null ? <p className={cnt.note()}><RichMathText text={config.compareHint} /></p> : null;
  const differLine = isDone && compare !== null ? (
    <p className={cnt.step({ tone: "warn" })}>
      <RichMathText
        text={fill(config.differLine, {
          x: shorts[compare],
          list: groupTex(shorts, grid[compare]),
          bar: barTex,
          places: placesTex(shorts, differences(grid, compare, bar)),
        })}
      />
    </p>
  ) : null;
  const conclusionLine = isDone ? <p className={cnt.verdict({ ok: true })}><RichMathText text={config.conclusion} /></p> : null;
  return (
    <div className={cnt.panel()}>
      <div className={cnt.counter()}>
        {countCards}
      </div>
      {selfNote}
      {buildBody}
      {builtLine}
      {compareHint}
      {differLine}
      {conclusionLine}
    </div>
  );
}
