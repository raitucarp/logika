"use client";

import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { flatMap, isEmpty, map } from "lodash-es";
import type { PairsLabProductConfig } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { pairTex, pickInOrder, productRows, setTex, toggleMember } from "./pairs-math";
import { lab } from "./lab.styles";
import { pairOrder } from "./PairOrderCard.styles";
import { productGrid as s } from "./ProductGridCard.styles";
import { ProductGridTable, type Hit } from "./ProductGridTable";

export function ProductGridCard({ config }: { readonly config: PairsLabProductConfig }) {
  const [chosenA, setChosenA] = useState<string[]>(config.universeA.slice(0, 2));
  const [chosenB, setChosenB] = useState<string[]>(config.universeB.slice(0, 3));
  const [isSwapped, setSwapped] = useState(false);
  const [hit, setHit] = useState<Hit | null>(null);

  const setA = pickInOrder(config.universeA, chosenA);
  const setB = pickInOrder(config.universeB, chosenB);
  const [rowSet, colSet] = isSwapped ? [setB, setA] : [setA, setB];
  const [rowAxis, colAxis] = isSwapped ? (["setB", "setA"] as const) : (["setA", "setB"] as const);
  const [rowName, colName] = isSwapped ? ["B", "A"] : ["A", "B"];
  const rows = productRows(rowSet, colSet);
  const pairs = flatMap(rows, (r) => map(r, ([x, y]) => pairTex(x, y)));
  const productName = `${rowName} \\times ${colName}`;
  const countTex = `|${productName}| = ${rowSet.length} \\cdot ${colSet.length} = ${pairs.length}`;
  const hitPair = hit ? rows[hit.row]?.[hit.col] : null;

  const pickers = [
    { label: config.setALabel, axis: "setA" as const, universe: config.universeA, list: chosenA, set: setChosenA },
    { label: config.setBLabel, axis: "setB" as const, universe: config.universeB, list: chosenB, set: setChosenB },
  ];

  const toggleSwapped = () => setSwapped((wasSwapped) => !wasSwapped);
  const setPickers = pickers.map((grp) => {
    const memberToggles = grp.universe.map((item) => {
      const toggleItem = () => grp.set((prev) => toggleMember(prev, item));
      return (
        <button
          key={item}
          type="button"
          onClick={toggleItem}
          className={lab.memberToggle({ active: grp.list.includes(item), shape: "mono", fill: grp.axis })}
        >
          {item}
        </button>
      );
    });
    return (
      <div key={grp.axis} className={surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" })}>
        <div className={lab.setLabel({ set: grp.axis })}>{grp.label}</div>
        <div className="flex flex-wrap gap-2">
          {memberToggles}
        </div>
      </div>
    );
  });
  const productTable = isEmpty(pairs) ? (
    <p className={pairOrder.note()}><RichMathText text={config.emptyNote} /></p>
  ) : (
    <ProductGridTable
      rows={rows} rowSet={rowSet} colSet={colSet} rowAxis={rowAxis} colAxis={colAxis} colName={colName}
      corner={config.rowPrefix} hit={hit} onHit={setHit}
    />
  );
  const inspectBadge = hitPair ? (
    <span className={lab.badge({ tone: "selection" })}>
      {config.inspectPrefix}{" "}
      <MathTex tex={`${pairTex(hitPair[0], hitPair[1])} \\in ${productName}`} />
    </span>
  ) : null;
  const swappedNote = isSwapped ? <p className={pairOrder.note()}><RichMathText text={config.swappedNote} /></p> : null;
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
        <button type="button" onClick={toggleSwapped} className={pairOrder.swap()}>
          <ArrowLeftRight className="h-3.5 w-3.5" /> {config.swapLabel}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {setPickers}
      </div>

      {productTable}

      {inspectBadge}
      {swappedNote}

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
