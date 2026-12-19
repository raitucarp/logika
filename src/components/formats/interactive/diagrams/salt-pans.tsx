import React from "react";
import { flatMap, join, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { panText, triangle, walkOf, zigCode, zigPan } from "@/components/formats/labs/zig-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { SIDE, cx, cy, ZIG, Field, Windmill, Heads, RowRope } from "./salt-pans-parts";

const ZIG_CORD_SHAPE = { stroke: INK.gold, strokeWidth: "1.8", strokeLinejoin: "round", fill: "none" } as const;

function ZigCord() {
  const zigzagPoints = join(
    map(ZIG, ({ n, m }) => `${cx(m)},${cy(n)}`),
    " ",
  );
  return <polyline points={zigzagPoints} {...ZIG_CORD_SHAPE} />;
}

const HEAPS_AND_SLATE = {
  heap: { fill: "var(--bg-surface, #fff)", stroke: INK.soft, strokeWidth: "0.8" },
  slate: { x: 84, y: 40, width: 33, height: 33, rx: 2, fill: INK.strong, opacity: 0.85, stroke: NO_OUTLINE },
  codes: { fontSize: "4", fill: INK.gold, stroke: NO_OUTLINE, textAnchor: "middle" },
} as const;

function HeapsAndSlate() {
  const heaps = map(ZIG, (p) => {
    const heapKey = `${p.n},${p.m}`;
    const heapPath = `M${cx(p.m) - 4} ${cy(p.n) + 3} L${cx(p.m)} ${cy(p.n) - 3} L${cx(p.m) + 4} ${cy(p.n) + 3} Z`;
    return <path key={heapKey} d={heapPath} {...HEAPS_AND_SLATE.heap} />;
  });
  const slateCodes = flatMap(range(SIDE), (n) =>
    map(range(SIDE - n), (m) => {
      const slateCodeKey = `${n},${m}`;
      const slateCode = { x: 89 + m * 6, y: 46 + n * 6 };
      return (
        <text key={slateCodeKey} {...slateCode}>
          {zigCode({ n, m })}
        </text>
      );
    }),
  );
  return (
    <>
      {heaps}
      <rect {...HEAPS_AND_SLATE.slate} />
      <g {...HEAPS_AND_SLATE.codes}>{slateCodes}</g>
    </>
  );
}

const RACK = {
  line: { stroke: INK.soft, strokeWidth: "1" },
  bayLoop: { rx: 5, ry: 4.5, stroke: INK.soft, strokeWidth: "0.9" },
  rowLabel: { x: 41 },
  columnLabel: { y: 9 },
  frame: { x: 44, y: 12, width: 62, height: 62, stroke: INK.soft, strokeWidth: "1.6" },
  cord: { stroke: INK.gold, strokeWidth: "1.5", fill: "none" },
  rowHeads: { fontSize: "4.6", fill: INK.strong, stroke: NO_OUTLINE, textAnchor: "end", fontWeight: "bold" },
  columnHeads: { fontSize: "5", fill: INK.strong, stroke: NO_OUTLINE, textAnchor: "middle", fontWeight: "bold" },
} as const;

function Rack() {
  const bay = (r: number, k: number) => ({ x: 46 + k * 15, y: 14 + r * 15 });
  const cord = walkOf("zigzag", triangle(4));
  const rackLines = map(range(1, 4), (i) => {
    const linePath = `M${44 + i * 15.5} 12 V74 M44 ${12 + i * 15.5} H106`;
    return <path key={i} d={linePath} {...RACK.line} />;
  });
  const cordPoints = join(
    map(cord, ({ n, m }) => `${bay(n, m).x + 6},${bay(n, m).y + 8}`),
    " ",
  );
  const cordLoops = map(cord, (p) => {
    const bayLoopKey = `${p.n},${p.m}`;
    const bayLoop = { cx: bay(p.n, p.m).x + 6, cy: bay(p.n, p.m).y + 8 };
    return <ellipse key={bayLoopKey} {...bayLoop} {...RACK.bayLoop} />;
  });
  const rowLabels = map(range(4), (r) => {
    const rowLabelY = bay(r, 0).y + 9;
    return (
      <text key={r} {...RACK.rowLabel} y={rowLabelY}>
        {panText(zigPan(r))}
      </text>
    );
  });
  const columnLabels = map(range(4), (k) => {
    const columnLabelX = bay(0, k).x + 6;
    return (
      <text key={k} x={columnLabelX} {...RACK.columnLabel}>
        {k}
      </text>
    );
  });
  return (
    <>
      <rect {...RACK.frame} />
      {rackLines}
      {cordLoops}
      <polyline points={cordPoints} {...RACK.cord} />
      <g {...RACK.rowHeads}>{rowLabels}</g>
      <g {...RACK.columnHeads}>{columnLabels}</g>
    </>
  );
}

export function SaltPansDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => (
      <>
        <Windmill />
        <Field />
      </>
    ))
    .with(2, () => (
      <>
        <Field />
        <Heads />
      </>
    ))
    .with(3, () => (
      <>
        <Field />
        <Heads />
        <RowRope />
      </>
    ))
    .with(4, () => (
      <>
        <Field />
        <Heads />
        <ZigCord />
      </>
    ))
    .with(5, () => (
      <>
        <Field />
        <ZigCord />
        <HeapsAndSlate />
      </>
    ))
    .otherwise(() => <Rack />);
}
