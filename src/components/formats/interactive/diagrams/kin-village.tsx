import React from "react";
import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, washOf } from "./inks";
import { NILA, House, LoopHouses, TwoWayTitian, ShortcutTrio } from "./kin-village-parts";

const KIN_MATS = {
  kinHouse: { s: 0.42 },
  mat: { rx: "26", ry: "14", strokeWidth: "1.8" },
} as const;

function KinMats() {
  const spreads = [
    { cx: 60, cy: 24, dye: NILA, n: 4 },
    { cx: 30, cy: 60, dye: INK.primary, n: 3 },
    { cx: 90, cy: 60, dye: INK.gold, n: 2 },
  ];
  const kinMats = map(spreads, (m) => {
    const matHouses = times(m.n, (j) => {
      const kinHouse = { x: m.cx + (j - (m.n - 1) / 2) * 11, y: m.cy + 8 };
      return <House key={j} {...kinHouse} dye={m.dye} {...KIN_MATS.kinHouse} />;
    });
    const mat = { cx: m.cx, cy: m.cy + 4, fill: washOf(m.dye, 18) };
    return (
      <g key={m.dye}>
        <ellipse {...mat} {...KIN_MATS.mat} stroke={m.dye} />
        {matHouses}
      </g>
    );
  });
  return <>{kinMats}</>;
}

const NGADHU_ROW = {
  roof: { stroke: INK.soft, strokeWidth: "1.6", fill: washOf(INK.gold, 16) },
  trunk: { stroke: INK.soft, strokeWidth: "2.4" },
  band: { strokeWidth: "2.4" },
  ground: { d: "M8 76 H112", stroke: INK.soft, strokeWidth: "1.8" },
} as const;

function NgadhuRow() {
  const ngadhuPosts = map(
    [
      [30, NILA],
      [60, INK.primary],
      [90, INK.gold],
    ] as const,
    ([x, dye]) => {
      const roofPath = `M${x - 14} 30 Q${x} 14 ${x + 14} 30 Z`;
      const trunkPath = `M${x} 30 V76`;
      const bandPath = `M${x - 4} 50 H${x + 4} M${x - 4} 54 H${x + 4}`;
      return (
        <g key={x}>
          <path d={roofPath} {...NGADHU_ROW.roof} />
          <path d={trunkPath} {...NGADHU_ROW.trunk} />
          <path d={bandPath} stroke={dye} {...NGADHU_ROW.band} />
        </g>
      );
    },
  );
  return (
    <>
      <path {...NGADHU_ROW.ground} />
      {ngadhuPosts}
    </>
  );
}

const WATER_TURN_JARS = {
  pour: { stroke: INK.soft, strokeWidth: "1.4" },
  jar: { stroke: INK.soft, strokeWidth: "1.6", fill: washOf(INK.primary, 10) },
  band: { strokeWidth: "2.6" },
  ground: { d: "M8 76 H112", stroke: INK.soft, strokeWidth: "1.8" },
} as const;

function WaterTurnJars() {
  const jars = map(
    [
      [28, NILA],
      [60, INK.primary],
      [92, INK.gold],
    ] as const,
    ([x, dye]) => {
      const pourMarks = times(3, (j) => {
        const pourPath = `M${x - 8 + j * 8} 74 V${62 - j * 4}`;
        return <path key={j} d={pourPath} {...WATER_TURN_JARS.pour} />;
      });
      const jarPath = `M${x - 6} 34 H${x + 6} L${x + 4} 40 Q${x + 16} 52 ${x + 10} 70 H${x - 10} Q${x - 16} 52 ${x - 4} 40 Z`;
      const bandPath = `M${x - 12} 52 H${x + 12}`;
      return (
        <g key={x}>
          <path d={jarPath} {...WATER_TURN_JARS.jar} />
          <path d={bandPath} stroke={dye} {...WATER_TURN_JARS.band} />
          {pourMarks}
        </g>
      );
    },
  );
  return (
    <>
      <path {...WATER_TURN_JARS.ground} />
      {jars}
    </>
  );
}

export function KinVillageDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <LoopHouses />)
    .with(2, () => <TwoWayTitian />)
    .with(3, () => <ShortcutTrio />)
    .with(4, () => <KinMats />)
    .with(5, () => <NgadhuRow />)
    .otherwise(() => <WaterTurnJars />);
}
