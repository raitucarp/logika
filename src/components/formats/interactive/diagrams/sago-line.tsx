import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { PITH, F, G, AY, BY, CY, Log, Trough, Pot, link, Rack, Troughs, Pots } from "./sago-line-parts";

const RECORD = {
  post: { stroke: INK.soft, strokeWidth: "1.8" },
  knot: { r: 2.6, fill: INK.surface, stroke: INK.soft, strokeWidth: "1.2" },
  beam: { d: "M20 8 H100", stroke: INK.soft, strokeWidth: "2" },
} as const;

function Record() {
  const knots = [AY, BY, CY];
  const xs = [26, 60, 94];
  const recordPosts = map(xs, (x) => {
    const postPath = `M${x} 8 V76`;
    return <path key={x} d={postPath} {...RECORD.post} />;
  });
  const firstLinks = map(F, (j, i) => link(26, AY[i], 60, BY[j], INK.secondary, `f${i}`));
  const secondLinks = map(G, (k, j) => link(60, BY[j], 94, CY[k], INK.primary, `g${j}`));
  const compositeLinks = map(F, (j, i) => link(26, AY[i], 94, CY[G[j]], INK.gold, `d${i}`, 14));
  const knotDots = map(knots, (col, c) =>
    map(col, (y) => {
      const knotKey = `${c}-${y}`;
      return <circle key={knotKey} cx={xs[c]} cy={y} {...RECORD.knot} />;
    }),
  );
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

const MATS = {
  bowl: { rx: 4, ry: 2.6, fill: PITH, stroke: INK.soft, strokeWidth: "1.1" },
  leftTally: { stroke: INK.soft, strokeWidth: "1" },
  rightTally: { stroke: INK.soft, strokeWidth: "1" },
  leftMat: { x: 6, y: 22, width: 50, height: 40, rx: 3, stroke: INK.soft, strokeWidth: "1.4" },
  rightMat: { x: 64, y: 22, width: 50, height: 40, rx: 3, stroke: INK.soft, strokeWidth: "1.4" },
  leftover: { cx: 31, cy: 72, r: 3, fill: INK.gold, stroke: NO_OUTLINE },
} as const;

function Mats() {
  const bowls = (n: number, x0: number) =>
    map(range(n), (i) => {
      const bowlKey = `${x0}-${i}`;
      const bowl = { cx: x0 + (i % 4) * 11, cy: 34 + Math.floor(i / 4) * 14 };
      return <ellipse key={bowlKey} {...bowl} {...MATS.bowl} />;
    });
  const leftLegs = map(range(4), (i) => {
    const leftTallyKey = `l${i}`;
    const leftTallyPath = `M${12 + i * 3} 56 V60`;
    return <path key={leftTallyKey} d={leftTallyPath} {...MATS.leftTally} />;
  });
  const rightLegs = map(range(3), (i) => {
    const rightTallyKey = `r${i}`;
    const rightTallyPath = `M${70 + i * 3} 56 V60`;
    return <path key={rightTallyKey} d={rightTallyPath} {...MATS.rightTally} />;
  });
  return (
    <>
      <rect {...MATS.leftMat} />
      <rect {...MATS.rightMat} />
      {bowls(8, 15)}
      {bowls(7, 73)}
      <circle {...MATS.leftover} />
      {leftLegs}
      {rightLegs}
    </>
  );
}

const FAMILIES = {
  log: { x: 16 },
  trough: { x: 60 },
  pot: { x: 100 },
} as const;

function Families() {
  const ay = [30, 50];
  const by = [22, 40, 58];
  const logs = map(ay, (y) => <Log key={y} {...FAMILIES.log} y={y} />);
  const troughs = map(by, (y) => <Trough key={y} {...FAMILIES.trough} y={y} />);
  const pots = map(by, (y, k) => {
    const isPotEmpty = k === 2;
    return <Pot key={y} {...FAMILIES.pot} y={y} isEmpty={isPotEmpty} />;
  });
  const logLinks = map(ay, (y, i) => link(28, y, 50, by[i], INK.secondary, `h${i}`));
  const potLinks = map(by, (y) => link(70, y, 92, y, INK.primary, `k${y}`));
  return (
    <>
      {logs}
      {troughs}
      {pots}
      {logLinks}
      {potLinks}
    </>
  );
}

export function SagoLineDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Rack />)
    .with(2, () => <Troughs />)
    .with(3, () => <Pots />)
    .with(4, () => <Record />)
    .with(5, () => <Mats />)
    .otherwise(() => <Families />);
}
