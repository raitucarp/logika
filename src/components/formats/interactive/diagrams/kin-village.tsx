import React from "react";
import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, washOf } from "./inks";
import { NILA, House, LoopHouses, TwoWayTitian, ShortcutTrio } from "./kin-village-parts";

interface Spread {
  houseCount: number;
  centerX: number;
  centerY: number;
  dye: string;
}

const KIN_MATERIALS = {
  kinHouse: { scale: 0.42 },
  material: { rx: "26", ry: "14", strokeWidth: "1.8" },
} as const;

const renderKinMaterial = (spread: Spread) => {
  const renderMaterialHouse = (index: number) => {
    const kinHouse = { x: spread.centerX + (index - (spread.houseCount - 1) / 2) * 11, y: spread.centerY + 8 };
    return <House key={index} {...kinHouse} dye={spread.dye} {...KIN_MATERIALS.kinHouse} />;
  };
  const materialHouses = times(spread.houseCount, renderMaterialHouse);
  const material = { cx: spread.centerX, cy: spread.centerY + 4, fill: washOf(spread.dye, 18) };
  return (
    <g key={spread.dye}>
      <ellipse {...material} {...KIN_MATERIALS.material} stroke={spread.dye} />
      {materialHouses}
    </g>
  );
};

function KinMaterials() {
  const spreads = [
    { centerX: 60, centerY: 24, dye: NILA, houseCount: 4 },
    { centerX: 30, centerY: 60, dye: INK.primary, houseCount: 3 },
    { centerX: 90, centerY: 60, dye: INK.gold, houseCount: 2 },
  ];
  const kinMaterials = map(spreads, renderKinMaterial);
  return <>{kinMaterials}</>;
}

const NGADHU_ROW = {
  roof: { stroke: INK.soft, strokeWidth: "1.6", fill: washOf(INK.gold, 16) },
  trunk: { stroke: INK.soft, strokeWidth: "2.4" },
  band: { strokeWidth: "2.4" },
  ground: { d: "M8 76 H112", stroke: INK.soft, strokeWidth: "1.8" },
} as const;

const renderNgadhuPost = ([x, dye]:
  readonly [30, "#4a5bc4"] | readonly [60, "var(--accent-primary)"] | readonly [90, "var(--accent-gold)"]) => {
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
};

function NgadhuRow() {
  const ngadhuPosts = map(
    [
      [30, NILA],
      [60, INK.primary],
      [90, INK.gold],
    ] as const,
    renderNgadhuPost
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

const renderJar = ([x, dye]:
  readonly [60, "var(--accent-primary)"] | readonly [28, "#4a5bc4"] | readonly [92, "var(--accent-gold)"]) => {
  const renderPourMark = (index: number) => {
    const pourPath = `M${x - 8 + index * 8} 74 V${62 - index * 4}`;
    return <path key={index} d={pourPath} {...WATER_TURN_JARS.pour} />;
  };
  const pourMarks = times(3, renderPourMark);
  const jarPath = `M${x - 6} 34 H${x + 6} L${x + 4} 40 Q${x + 16} 52 ${x + 10} 70 H${x - 10} Q${x - 16} 52 ${x - 4} 40 Z`;
  const bandPath = `M${x - 12} 52 H${x + 12}`;
  return (
    <g key={x}>
      <path d={jarPath} {...WATER_TURN_JARS.jar} />
      <path d={bandPath} stroke={dye} {...WATER_TURN_JARS.band} />
      {pourMarks}
    </g>
  );
};

function WaterTurnJars() {
  const jars = map(
    [
      [28, NILA],
      [60, INK.primary],
      [92, INK.gold],
    ] as const,
    renderJar
  );
  return (
    <>
      <path {...WATER_TURN_JARS.ground} />
      {jars}
    </>
  );
}

const whenOne = () => <LoopHouses />;
const whenTwo = () => <TwoWayTitian />;
const whenThree = () => <ShortcutTrio />;
const whenFour = () => <KinMaterials />;
const whenFive = () => <NgadhuRow />;
const otherwiseWaterTurnJars = () => <WaterTurnJars />;

export function KinVillageDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseWaterTurnJars);
}
