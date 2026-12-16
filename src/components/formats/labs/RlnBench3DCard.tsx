"use client";

import React, { useMemo, useState } from "react";
import { map } from "lodash-es";
import type { RlnBenchConfig } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RlnBench3D } from "./RlnBench3D";
import { RlnLegendRow } from "./RlnSquaresCard";
import type { BenchKey } from "./rln-bench-props";
import type { BenchSpec } from "./rln-bench-scene";
import { fill, rulerSlots, squareSlots, squares } from "./rln-math";
import { lab } from "./lab.styles";
import { rln } from "./RealLineLabs.styles";

/** The short 3D tag a pick shows in the stage caption. */
const tagOf = (key: BenchKey, tags: BenchSpec["tags"]) =>
  ({ floor: tags.floor, panelA: tags.panel, panelB: tags.panel, overlap: tags.overlap, cornerL: tags.corner, cornerR: tags.corner, batten: tags.side, ruler: tags.lo })[key];

/** What a pick says, by part. */
const pickOf = (key: BenchKey, config: RlnBenchConfig) =>
  ({ floor: config.picks.floor, panelA: config.picks.panel, panelB: config.picks.panel, overlap: config.picks.overlap, cornerL: config.picks.corner, cornerR: config.picks.corner, batten: config.picks.batten, ruler: config.picks.ruler })[key];

/**
 * Lab 3 · the tongkonan workbench: Ne' Lai lays two carved panels of side n in opposite corners of a plank floor
 * of side m, and beside it lays a batten across a panel of side 1, against a bamboo ruler marked in fractions.
 */
export function RlnBench3DCard({ config }: { config: RlnBenchConfig }) {
  const [floorIdx, setFloorIdx] = useState(0);
  const [rulerIdx, setRulerIdx] = useState(0);
  const [picked, setPicked] = useState<BenchKey | null>(null);
  const floor = config.floors[floorIdx] ?? config.floors[0];
  const ruler = config.rulers[rulerIdx] ?? config.rulers[0];
  const slots = useMemo(() => ({ ...squareSlots(squares(floor.m, floor.n)), ...rulerSlots(ruler.d) }), [floor, ruler]);
  const spec: BenchSpec = useMemo(() => ({
    m: floor.m,
    n: floor.n,
    d: ruler.d,
    a: slots.a,
    tags: {
      floor: fill(config.tags.floor, slots),
      panel: fill(config.tags.panel, slots),
      overlap: fill(config.tags.overlap, slots),
      corner: fill(config.tags.corner, slots),
      side: fill(config.tags.side, slots),
      lo: fill(config.tags.mark, { ...slots, a: slots.a }),
      hi: fill(config.tags.mark, { ...slots, a: slots.b }),
    },
  }), [floor, ruler, slots, config.tags]);

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.floorsLabel}</span>
        <div className={rln.row()}>
          {map(config.floors, (f, i) => (
            <button key={`${f.m}-${f.n}`} type="button" onClick={() => { setFloorIdx(i); setPicked(null); }} className={lab.toggle({ active: i === floorIdx, outlined: true })}>
              <RichMathText text={f.label} />
            </button>
          ))}
        </div>
        <span className={lab.label({ size: "xs", caps: true })}>{config.rulersLabel}</span>
        <div className={rln.row()}>
          {map(config.rulers, (r, i) => (
            <button key={r.d} type="button" onClick={() => { setRulerIdx(i); setPicked(null); }} className={lab.toggle({ active: i === rulerIdx, outlined: true })}>
              <RichMathText text={r.label} />
            </button>
          ))}
        </div>
      </div>

      <RlnBench3D spec={spec} picked={picked} hint={config.stageHint} tag={picked ? tagOf(picked, spec.tags) : null} onPick={setPicked} />
      <RlnLegendRow legend={config.legend} />

      <div className={rln.panel()}>
        <p className={rln.step({ tone: picked ? "bound" : "plain" })}><RichMathText text={picked ? fill(pickOf(picked, config), slots) : config.idleLine} /></p>
        <p className={rln.step()}>
          <RichMathText text={fill(config.floorLine, slots)} />
          <br />
          <RichMathText text={fill(config.rulerLine, slots)} />
        </p>
        <p className={rln.verdict()}><RichMathText text={config.verdict} /></p>
      </div>
    </section>
  );
}
