import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import {
  PITH,
  TRUNK_TO_TROUGH,
  TROUGH_TO_POT,
  TRUNK_Y,
  BY,
  centerY,
  link,
  Rack,
  Troughs,
  Pots,
} from "./sago-line-parts";
import { Families } from "./sago-line-families";

const RECORD = {
  post: { stroke: INK.soft, strokeWidth: "1.8" },
  knot: { r: 2.6, fill: INK.surface, stroke: INK.soft, strokeWidth: "1.2" },
  beam: { d: "M20 8 H100", stroke: INK.soft, strokeWidth: "2" },
} as const;

const renderRecordPost = (x: number) => {
  const postPath = `M${x} 8 V76`;
  return <path key={x} d={postPath} {...RECORD.post} />;
};
const createFirstLink = (troughIndex: number, index: number) =>
  link(26, TRUNK_Y[index], 60, BY[troughIndex], INK.secondary, `f${index}`);
const createSecondLink = (potIndex: number, index: number) =>
  link(60, BY[index], 94, centerY[potIndex], INK.primary, `g${index}`);
const createCompositeLink = (troughIndex: number, index: number) =>
  link(26, TRUNK_Y[index], 94, centerY[TROUGH_TO_POT[troughIndex]], INK.gold, `d${index}`, 14);

function Record() {
  const knots = [TRUNK_Y, BY, centerY];
  const xValues = [26, 60, 94];
  const recordPosts = map(xValues, renderRecordPost);
  const firstLinks = map(TRUNK_TO_TROUGH, createFirstLink);
  const secondLinks = map(TROUGH_TO_POT, createSecondLink);
  const compositeLinks = map(TRUNK_TO_TROUGH, createCompositeLink);
  const createKnotDot = (column: number[], index: number) => {
    const renderRecordKnot = (y: number) => {
      const knotKey = `${index}-${y}`;
      return <circle key={knotKey} cx={xValues[index]} cy={y} {...RECORD.knot} />;
    };
    return map(column, renderRecordKnot);
  };
  const knotDots = map(knots, createKnotDot);
  return (
    <>
      {recordPosts}
      <path {...RECORD.beam} />
      {firstLinks}
      {secondLinks}
      {compositeLinks}
      {knotDots}
    </>
  );
}

const MATERIALS = {
  bowl: { rx: 4, ry: 2.6, fill: PITH, stroke: INK.soft, strokeWidth: "1.1" },
  leftTally: { stroke: INK.soft, strokeWidth: "1" },
  rightTally: { stroke: INK.soft, strokeWidth: "1" },
  leftMaterial: { x: 6, y: 22, width: 50, height: 40, rx: 3, stroke: INK.soft, strokeWidth: "1.4" },
  rightMaterial: { x: 64, y: 22, width: 50, height: 40, rx: 3, stroke: INK.soft, strokeWidth: "1.4" },
  leftover: { cx: 31, cy: 72, r: 3, fill: INK.gold, stroke: NO_OUTLINE },
} as const;

const renderLeftLeg = (index: number) => {
  const leftTallyKey = `l${index}`;
  const leftTallyPath = `M${12 + index * 3} 56 V60`;
  return <path key={leftTallyKey} d={leftTallyPath} {...MATERIALS.leftTally} />;
};
const renderRightLeg = (index: number) => {
  const rightTallyKey = `r${index}`;
  const rightTallyPath = `M${70 + index * 3} 56 V60`;
  return <path key={rightTallyKey} d={rightTallyPath} {...MATERIALS.rightTally} />;
};

function Materials() {
  const bowls = (bowlCount: number, x0: number) => {
    const renderIndex = (index: number) => {
      const bowlKey = `${x0}-${index}`;
      const bowl = { cx: x0 + (index % 4) * 11, cy: 34 + Math.floor(index / 4) * 14 };
      return <ellipse key={bowlKey} {...bowl} {...MATERIALS.bowl} />;
    };
    return map(range(bowlCount), renderIndex);
  };
  const leftLegs = map(range(4), renderLeftLeg);
  const rightLegs = map(range(3), renderRightLeg);
  return (
    <>
      <rect {...MATERIALS.leftMaterial} />
      <rect {...MATERIALS.rightMaterial} />
      {bowls(8, 15)}
      {bowls(7, 73)}
      <circle {...MATERIALS.leftover} />
      {leftLegs}
      {rightLegs}
    </>
  );
}

const whenOne = () => <Rack />;
const whenTwo = () => <Troughs />;
const whenThree = () => <Pots />;
const whenFour = () => <Record />;
const whenFive = () => <Materials />;
const otherwiseFamilies = () => <Families />;

export function SagoLineDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseFamilies);
}
