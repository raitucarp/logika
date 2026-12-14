"use client";

import React from "react";
import { map, range } from "lodash-es";
import type { CntTableConfig } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { differences, groupTex, placesTex, type Grid, type Members } from "./cnt-math";
import { cnt } from "./CantorLabs.styles";

interface CntTableReadoutProps {
  config: CntTableConfig;
  shorts: string[];
  grid: Grid;
  bar: Members;
  built: number;
  compare: number | null;
  held: number;
  self: boolean;
}

/** What the sheet says: each decided house of the list nobody holds, the finished list, a compared row, and the count 2ⁿ against n. */
export function CntTableReadout({ config, shorts, grid, bar, built, compare, held, self }: CntTableReadoutProps) {
  const n = grid.length;
  const done = built >= n;
  const lists = 2 ** n;
  const barTex = groupTex(shorts, bar);
  const counts = [
    { num: n, tone: "ink" as const, label: config.countLabels.houses },
    { num: held, tone: "gold" as const, label: config.countLabels.held },
    { num: lists, tone: "warn" as const, label: config.countLabels.possible },
  ];
  return (
    <div className={cnt.panel()}>
      <div className={cnt.counter()}>
        {map(counts, (c) => (
          <div key={c.label} className={cnt.count()}>
            <span className={cnt.countNum({ tone: c.tone })}>{c.num}</span>
            <span className={cnt.countLabel()}><RichMathText text={c.label} /></span>
          </div>
        ))}
      </div>
      {self && <p className={cnt.step({ tone: "ok" })}><RichMathText text={config.selfNote} /></p>}
      {built === 0 ? (
        <p className={cnt.note()}><RichMathText text={config.buildHint} /></p>
      ) : (
        <ul className={cnt.steps()}>
          {map(range(Math.min(built, n)), (y) => (
            <li key={y} className={cnt.step({ tone: bar[y] ? "warn" : "plain" })}>
              <RichMathText text={fill(bar[y] ? config.outsiderStep : config.memberStep, { x: shorts[y] })} />
            </li>
          ))}
        </ul>
      )}
      {done && <p className={cnt.step({ tone: "gold" })}><RichMathText text={fill(config.builtLine, { bar: barTex, free: lists - held })} /></p>}
      {done && compare === null && <p className={cnt.note()}><RichMathText text={config.compareHint} /></p>}
      {done && compare !== null && (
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
      )}
      {done && <p className={cnt.verdict({ ok: true })}><RichMathText text={config.conclusion} /></p>}
    </div>
  );
}
