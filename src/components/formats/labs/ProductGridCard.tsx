"use client";

import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { flatMap, isEmpty, map } from "lodash-es";
import { match, P } from "ts-pattern";
import type { PairsLabProductConfig } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { pairTex, pickInOrder, productRows, setTex, toggleMember } from "./pairs-math";
import { lab } from "./lab.styles";
import { pairOrder } from "./PairOrderCard.styles";
import { productGrid as s } from "./ProductGridCard.styles";

type Hit = { row: number; col: number } | null;

const cellState = (hit: Hit, row: number, col: number) =>
  match(hit)
    .with(null, () => "idle" as const)
    .with({ row, col }, () => "hit" as const)
    .with(P.union({ row }, { col }), () => "lane" as const)
    .otherwise(() => "idle" as const);

export function ProductGridCard({ config }: { config: PairsLabProductConfig }) {
  const [chosenA, setChosenA] = useState<string[]>(config.universeA.slice(0, 2));
  const [chosenB, setChosenB] = useState<string[]>(config.universeB.slice(0, 3));
  const [swapped, setSwapped] = useState(false);
  const [hit, setHit] = useState<Hit>(null);

  const setA = pickInOrder(config.universeA, chosenA);
  const setB = pickInOrder(config.universeB, chosenB);
  const [rowSet, colSet] = swapped ? [setB, setA] : [setA, setB];
  const [rowAxis, colAxis] = swapped ? (["setB", "setA"] as const) : (["setA", "setB"] as const);
  const [rowName, colName] = swapped ? ["B", "A"] : ["A", "B"];
  const rows = productRows(rowSet, colSet);
  const pairs = flatMap(rows, (r) => map(r, ([x, y]) => pairTex(x, y)));
  const productName = `${rowName} \\times ${colName}`;
  const countTex = `|${productName}| = ${rowSet.length} \\cdot ${colSet.length} = ${pairs.length}`;
  const hitPair = hit && rows[hit.row]?.[hit.col];

  const pickers = [
    { label: config.setALabel, axis: "setA" as const, universe: config.universeA, list: chosenA, set: setChosenA },
    { label: config.setBLabel, axis: "setB" as const, universe: config.universeB, list: chosenB, set: setChosenB },
  ];

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}>
            <RichMathText text={config.title} />
          </h2>
          <p className={text({ leading: "none", className: "mt-1" })}>
            <RichMathText text={config.hint} />
          </p>
        </div>
        <button type="button" onClick={() => setSwapped((v) => !v)} className={pairOrder.swap()}>
          <ArrowLeftRight className="h-3.5 w-3.5" /> {config.swapLabel}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {pickers.map((grp) => (
          <div key={grp.axis} className={surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" })}>
            <div className={lab.setLabel({ set: grp.axis })}>{grp.label}</div>
            <div className="flex flex-wrap gap-2">
              {grp.universe.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => grp.set((prev) => toggleMember(prev, item))}
                  className={lab.memberToggle({ active: grp.list.includes(item), shape: "mono", fill: grp.axis })}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {isEmpty(pairs) ? (
        <p className={pairOrder.note()}><RichMathText text={config.emptyNote} /></p>
      ) : (
        <div
          className={s.grid()}
          style={{ gridTemplateColumns: `minmax(3.5rem, auto) repeat(${colSet.length}, minmax(4.5rem, 1fr))` }}
          onMouseLeave={() => setHit(null)}
        >
          <div className={s.corner()}>{config.rowPrefix}</div>
          {colSet.map((y) => (
            <div key={`h-${y}`} className={s.head({ axis: colAxis })}>{y}</div>
          ))}
          {rows.map((row, ri) => (
            <React.Fragment key={`r-${rowSet[ri]}`}>
              <div className={s.head({ axis: rowAxis })}>
                <MathTex tex={`${colName}_{${rowSet[ri]}}`} />
              </div>
              {row.map(([x, y], ci) => (
                <button
                  key={`${x}-${y}`}
                  type="button"
                  onMouseEnter={() => setHit({ row: ri, col: ci })}
                  onFocus={() => setHit({ row: ri, col: ci })}
                  className={s.cell({ state: cellState(hit, ri, ci) })}
                >
                  <MathTex tex={pairTex(x, y)} />
                </button>
              ))}
            </React.Fragment>
          ))}
        </div>
      )}

      {hitPair && (
        <span className={lab.badge({ tone: "selection" })}>
          {config.inspectPrefix}{" "}
          <MathTex tex={`${pairTex(hitPair[0], hitPair[1])} \\in ${productName}`} />
        </span>
      )}
      {swapped && <p className={pairOrder.note()}><RichMathText text={config.swappedNote} /></p>}

      <div className={s.footer()}>
        <div className={surface({ variant: "elevated", radius: "2xl", padding: "sm" })}>
          <div className={s.listing()}><MathTex tex={`${productName} = ${setTex(pairs)}`} /></div>
        </div>
        <div className={s.count()}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.countLabel}</span>
          <MathTex tex={countTex} />
        </div>
      </div>
    </section>
  );
}
