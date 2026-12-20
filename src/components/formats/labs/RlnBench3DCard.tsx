"use client";

import React, { useMemo, useState } from "react";
import { map } from "lodash-es";
import type { RlnBenchConfig } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { RlnBench3D } from "./RlnBench3D";
import { RlnLegendRow } from "./RlnSquaresCard";
import type { BenchKey } from "./rln-bench-props";
import type { BenchSpec } from "./rln-bench-scene";
import { fill, rulerSlots, squareSlots, squares } from "./rln-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { rln } from "./RealLineLabs.styles";

/** The short 3D tag a pick shows in the stage caption. */
const tagOf = (key: BenchKey, { floor, panel, overlap, corner, side, lo }: BenchSpec["tags"]) =>
  ({ floor, panelA: panel, panelB: panel, overlap, cornerL: corner, cornerR: corner, batten: side, ruler: lo })[key];

/** What a pick says, by part. */
const pickOf = (key: BenchKey, { picks }: RlnBenchConfig) =>
  ({
    floor: picks.floor,
    panelA: picks.panel,
    panelB: picks.panel,
    overlap: picks.overlap,
    cornerL: picks.corner,
    cornerR: picks.corner,
    batten: picks.batten,
    ruler: picks.ruler,
  })[key];

/**
 * Lab 3 · the tongkonan workbench: Ne' Lai lays two carved panels of side n in opposite corners of a plank floor
 * of side m, and beside it lays a batten across a panel of side 1, against a bamboo ruler marked in fractions.
 */
export function RlnBench3DCard({ config }: { readonly config: RlnBenchConfig }) {
  const [floorIdx, setFloorIdx] = useState(0);
  const [rulerIdx, setRulerIdx] = useState(0);
  const [picked, setPicked] = useState<BenchKey | null>(null);
  const floor = config.floors[floorIdx] ?? config.floors[0];
  const ruler = config.rulers[rulerIdx] ?? config.rulers[0];
  const slots = useMemo(() => ({ ...squareSlots(squares(floor.m, floor.n)), ...rulerSlots(ruler.d) }), [floor, ruler]);
  const spec: BenchSpec = useMemo(
    () => ({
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
    }),
    [floor, ruler, slots, config.tags],
  );

  const floorButtons = map(config.floors, ({ m, n, label }, i) => {
    const chooseFloor = () => {
      setFloorIdx(i);
      setPicked(null);
    };
    const floorButtonKey = `${m}-${n}`;
    const floorButtonClassName = lab.toggle({ active: i === floorIdx, outlined: true });
    return (
      <button key={floorButtonKey} type={BUTTON_TYPE} onClick={chooseFloor} className={floorButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const rulerButtons = map(config.rulers, ({ d, label }, i) => {
    const chooseRuler = () => {
      setRulerIdx(i);
      setPicked(null);
    };
    const rulerButtonClassName = lab.toggle({ active: i === rulerIdx, outlined: true });
    return (
      <button key={d} type={BUTTON_TYPE} onClick={chooseRuler} className={rulerButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const pickedTag = picked ? tagOf(picked, spec.tags) : null;
  const pickedClassName = rln.step({ tone: picked ? "bound" : "plain" });
  const pickedText = picked ? fill(pickOf(picked, config), slots) : config.idleLine;
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LabelledRow className={LAB_STACKS.regular} label={config.floorsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={rln.row()}>{floorButtons}</div>
        <span className={LAB_LOOKS.smallCapsLabel}>{config.rulersLabel}</span>
        <div className={rln.row()}>{rulerButtons}</div>
      </LabelledRow>

      <RlnBench3D spec={spec} picked={picked} hint={config.stageHint} tag={pickedTag} onPick={setPicked} />
      <RlnLegendRow legend={config.legend} />

      <div className={rln.panel()}>
        <RichLine className={pickedClassName} text={pickedText} />
        <p className={rln.step()}>
          <RichMathText text={fill(config.floorLine, slots)} />
          <br />
          <RichMathText text={fill(config.rulerLine, slots)} />
        </p>
        <RichLine className={rln.verdict()} text={config.verdict} />
      </div>
    </LabCard>
  );
}
