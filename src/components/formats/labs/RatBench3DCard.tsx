"use client";

import React from "react";
import { Layers, Shuffle } from "lucide-react";
import { map, size } from "lodash-es";
import type { RatBenchConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RatBench3D } from "./RatBench3D";
import { fill } from "./inv-math";
import type { RatWriters } from "./rat-text";
import { useRatBench } from "./use-rat-bench";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

/**
 * Lab 3 · the tea bench in 3D. Every glass holds a blend ⟨daun, air⟩ and its colour depth is the ratio, so
 * equally strong blends look the same; grouping sets each class on one tray, the trays ordered from the
 * weakest blend to the strongest.
 */
export function RatBench3DCard({ config, w }: { readonly config: RatBenchConfig; readonly w: RatWriters }) {
  const bench = useRatBench(config, w);
  const { layout } = bench;

  const setButtons = map(config.sets, ({ id, label }) => {
    const chooseThisSet = () => bench.chooseSet(id);
    return (
      <button key={id} type="button" onClick={chooseThisSet} className={lab.toggle({ active: id === bench.set?.id, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const setNote = bench.set ? <p className={rat.note()}><RichMathText text={bench.set.note} /></p> : null;
  const sortIcon = bench.isSorted ? <Shuffle className="mr-1 inline h-3.5 w-3.5" /> : <Layers className="mr-1 inline h-3.5 w-3.5" />;
  const sortLabel = bench.isSorted ? config.unsortLabel : config.sortLabel;
  const benchView = { isSorted: bench.isSorted, picked: bench.picked };
  const idleNote = bench.pickedLine === null && !bench.isSorted ? <p className={rat.step()}><RichMathText text={config.idleLine} /></p> : null;
  const sortedNote = bench.isSorted ? (
    <p className={rat.step({ tone: "ok" })}>
      <RichMathText text={fill(config.sortedLine, { n: size(layout.spots), k: size(layout.trays) })} />
    </p>
  ) : null;
  const pickedNote = bench.pickedLine !== null ? <p className={rat.step({ tone: "gold" })}><RichMathText text={bench.pickedLine} /></p> : null;
  const orderNote = bench.isSorted ? <p className={rat.note()}><RichMathText text={config.orderNote} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={rat.row()}>
        <span className={lab.label()}>{config.setsLabel}</span>
        {setButtons}
      </div>
      {setNote}

      <div className={rat.row()}>
        <button type="button" onClick={bench.toggleSort} className={lab.toggle({ active: !bench.isSorted })}>
          {sortIcon}
          {sortLabel}
        </button>
      </div>

      <RatBench3D spec={bench.spec} view={benchView} hint={config.stageHint} tag={bench.tag} onPick={bench.pick} />

      <div className={rat.legend()}>
        <span className={rat.legendItem()}><span className={rat.dot({ kind: "gold" })} />{config.legendGlass}</span>
        <span className={rat.legendItem()}><span className={rat.dot({ kind: "tray" })} />{config.legendTray}</span>
      </div>

      <div className={rat.panel()}>
        {idleNote}
        {sortedNote}
        {pickedNote}
        {orderNote}
      </div>
    </section>
  );
}
