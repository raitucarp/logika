import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { WOOD, U, X, Y, W, Q, Label, Floor, Panel, Overlap } from "./tongkonan-squares-parts";

const CORNERS_PATCH = { width: Q - 2, height: Q - 2, stroke: INK.secondary, strokeWidth: "1", strokeDasharray: "2 1.2" } as const;

/** Step 5 · the two bare corners of side q = 2. */
function Corners() {
  const corners = map(
    [
      [X, Y],
      [X + W - Q, Y + W - Q],
    ],
    ([x, y]) => {
      const patch = { x: x + 1, y: y + 1 };
      const sideLabel = { x: x + Q / 2, y: y + Q / 2 + 1.5 };
      return (
        <g key={x}>
          <rect {...patch} {...CORNERS_PATCH} />
          <Label {...sideLabel} v={String(Q / U)} color={INK.secondary} />
        </g>
      );
    },
  );
  return <>{corners}</>;
}

const MEASURE = {
  unit: { fill: WOOD, stroke: INK.primary, strokeWidth: "1" },
  diagonal: { stroke: INK.gold, strokeWidth: "1.6" },
  batten: { stroke: INK.soft, strokeWidth: "2.2", strokeOpacity: "0.35" },
  sevenFifths: { v: "7/5", color: INK.primary, size: 3.6 },
  threeHalves: { v: "3/2", color: INK.primary, size: 3.6 },
} as const;

/** Step 6 · the measuring panel of side 1 (S units), the batten on its diagonal and the ruler in tenths beside it. */
function Measure() {
  const S = 24;
  const ox = 74;
  const oy = 44;
  const d = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
  const n = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
  const pt = (t: number, off: number) => ({ x: round(ox + d.x * t * S + n.x * off, 2), y: round(oy + d.y * t * S + n.y * off, 2) });
  const end = pt(1.6, 3);
  const measureTicks = map(range(0, 17), (k) => {
    const a = pt(k / 10, 2);
    const b = pt(k / 10, k % 5 === 0 ? 5 : 4);
    const isHot = k === 14 || k === 15;
    const tickStroke = isHot ? INK.primary : INK.soft;
    const tickWidth = isHot ? 0.9 : 0.4;
    const tickPath = `M${a.x} ${a.y} L${b.x} ${b.y}`;
    return <path key={k} d={tickPath} stroke={tickStroke} strokeWidth={tickWidth} />;
  });
  const diagonalPath = `M${ox} ${oy} L${ox + S} ${oy - S}`;
  const battenPath = `M${pt(0, 3).x} ${pt(0, 3).y} L${end.x} ${end.y}`;
  const sevenFifths = { x: pt(1.25, 11).x, y: pt(1.25, 11).y };
  const threeHalves = { x: pt(1.65, 9).x, y: pt(1.65, 9).y };
  return (
    <>
      <rect x={ox} y={oy - S} width={S} height={S} {...MEASURE.unit} />
      <path d={diagonalPath} {...MEASURE.diagonal} />
      <path d={battenPath} {...MEASURE.batten} />
      {measureTicks}
      <Label {...sevenFifths} {...MEASURE.sevenFifths} />
      <Label {...threeHalves} {...MEASURE.threeHalves} />
    </>
  );
}

const TONGKONAN_SQUARES_STEPS = {
  frontPanel: { which: "a" },
  backPanel: { which: "b" },
} as const;

export function TongkonanSquaresDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Floor />)
    .with(2, () => (
      <>
        <Floor />
        <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
      </>
    ))
    .with(3, () => (
      <>
        <Floor />
        <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
        <Panel {...TONGKONAN_SQUARES_STEPS.backPanel} />
      </>
    ))
    .with(4, () => (
      <>
        <Floor />
        <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
        <Panel {...TONGKONAN_SQUARES_STEPS.backPanel} />
        <Overlap />
      </>
    ))
    .with(5, () => (
      <>
        <Floor />
        <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
        <Panel {...TONGKONAN_SQUARES_STEPS.backPanel} />
        <Overlap />
        <Corners />
      </>
    ))
    .otherwise(() => (
      <>
        <Floor />
        <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
        <Panel {...TONGKONAN_SQUARES_STEPS.backPanel} />
        <Overlap />
        <Corners />
        <Measure />
      </>
    ));
}
