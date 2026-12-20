"use client";

import React, { useMemo, useState } from "react";
import { map } from "lodash-es";
import type { RealLineBenchConfiguration, RealLineFloor } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { RealLineBench3D } from "./RealLineBench3D";
import { RealLineLegendRow } from "./RealLineSquaresCard";
import type { BenchKey } from "./real-line-bench-props";
import type { BenchSpecification } from "./real-line-bench-panel";
import { fill, rulerSlots, squareSlots, squares } from "./real-line-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { realLine } from "./RealLineLabs.styles";
import type { RealLineRuler } from "@/data/schema/real-line-lab-bench";

/** The short 3D tag a pick shows in the stage caption. */
const tagOf = (key: BenchKey, { floor, panel, overlap, corner, side, low }: BenchSpecification["tags"]) =>
  ({
    floor,
    firstPanel: panel,
    secondPanel: panel,
    overlap,
    cornerL: corner,
    cornerR: corner,
    batten: side,
    ruler: low,
  })[key];

/** What a pick says, by part. */
const pickOf = (key: BenchKey, { picks }: RealLineBenchConfiguration) =>
  ({
    floor: picks.floor,
    firstPanel: picks.panel,
    secondPanel: picks.panel,
    overlap: picks.overlap,
    cornerL: picks.corner,
    cornerR: picks.corner,
    batten: picks.batten,
    ruler: picks.ruler,
  })[key];

interface RealLineBench3DCardProps {
  readonly configuration: RealLineBenchConfiguration;
}

/**
 * Lab 3 · the tongkonan workbench: Ne' Lai lays two carved panels of side n in opposite corners of a plank floor
 * of side m, and beside it lays a batten across a panel of side 1, against a bamboo ruler marked in fractions.
 */
export function RealLineBench3DCard({ configuration }: RealLineBench3DCardProps) {
  const [floorIndex, setFloorIndex] = useState(0);
  const [rulerIndex, setRulerIndex] = useState(0);
  const [picked, setPicked] = useState<BenchKey | null>(null);
  const floor = configuration.floors[floorIndex] ?? configuration.floors[0];
  const ruler = configuration.rulers[rulerIndex] ?? configuration.rulers[0];
  const slots = useMemo(
    () => ({ ...squareSlots(squares(floor.floorSide, floor.panelSide)), ...rulerSlots(ruler.denominator) }),
    [floor, ruler]
  );
  const specification: BenchSpecification = useMemo(
    () => ({
      floorSide: floor.floorSide,
      panelSide: floor.panelSide,
      denominator: ruler.denominator,
      numerator: slots.a,
      tags: {
        floor: fill(configuration.tags.floor, slots),
        panel: fill(configuration.tags.panel, slots),
        overlap: fill(configuration.tags.overlap, slots),
        corner: fill(configuration.tags.corner, slots),
        side: fill(configuration.tags.side, slots),
        low: fill(configuration.tags.mark, { ...slots, a: slots.a }),
        high: fill(configuration.tags.mark, { ...slots, a: slots.b }),
      },
    }),
    [floor, ruler, slots, configuration.tags]
  );
  const renderFloorButton = ({ floorSide, panelSide, label }: RealLineFloor, index: number) => {
    const chooseFloor = () => {
      setFloorIndex(index);
      setPicked(null);
    };
    const floorButtonKey = `${floorSide}-${panelSide}`;
    const floorButtonClassName = lab.toggle({ active: index === floorIndex, outlined: true });
    return (
      <button key={floorButtonKey} type={BUTTON_TYPE} onClick={chooseFloor} className={floorButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const floorButtons = map(configuration.floors, renderFloorButton);
  const renderRulerButton = ({ denominator, label }: RealLineRuler, index: number) => {
    const chooseRuler = () => {
      setRulerIndex(index);
      setPicked(null);
    };
    const rulerButtonClassName = lab.toggle({ active: index === rulerIndex, outlined: true });
    return (
      <button key={denominator} type={BUTTON_TYPE} onClick={chooseRuler} className={rulerButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };
  const rulerButtons = map(configuration.rulers, renderRulerButton);
  const pickedTag = picked ? tagOf(picked, specification.tags) : null;
  const pickedClassName = realLine.step({ tone: picked ? "bound" : "plain" });
  const pickedText = picked ? fill(pickOf(picked, configuration), slots) : configuration.idleLine;
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.floorsLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={realLine.row()}>{floorButtons}</div>
        <span className={LAB_LOOKS.smallCapsLabel}>{configuration.rulersLabel}</span>
        <div className={realLine.row()}>{rulerButtons}</div>
      </LabelledRow>

      <RealLineBench3D
        specification={specification}
        picked={picked}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={setPicked}
      />
      <RealLineLegendRow legend={configuration.legend} />

      <div className={realLine.panel()}>
        <RichLine className={pickedClassName} text={pickedText} />
        <p className={realLine.step()}>
          <RichMathText text={fill(configuration.floorLine, slots)} />
          <br />
          <RichMathText text={fill(configuration.rulerLine, slots)} />
        </p>
        <RichLine className={realLine.verdict()} text={configuration.verdict} />
      </div>
    </LabCard>
  );
}
