import { join, map, range } from "lodash-es";
import { panText, triangle, walkOf, zigPan } from "@/components/formats/labs/zig-math";
import { INK, NO_OUTLINE } from "./inks";
import type { Pan } from "@/components/formats/labs/zig-math";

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

const renderRackLine = (index: number) => {
  const linePath = `M${44 + index * 15.5} 12 V74 M44 ${12 + index * 15.5} H106`;
  return <path key={index} d={linePath} {...RACK.line} />;
};

export function Rack() {
  const bay = (row: number, column: number) => ({ x: 46 + column * 15, y: 14 + row * 15 });
  const cord = walkOf("zigzag", triangle(4));
  const rackLines = map(range(1, 4), renderRackLine);
  const createCordPoint = ({ row, column }: Pan) => `${bay(row, column).x + 6},${bay(row, column).y + 8}`;
  const cordPoints = join(map(cord, createCordPoint), " ");
  const renderCordLoop = (pan: Pan) => {
    const bayLoopKey = `${pan.row},${pan.column}`;
    const bayLoop = { cx: bay(pan.row, pan.column).x + 6, cy: bay(pan.row, pan.column).y + 8 };
    return <ellipse key={bayLoopKey} {...bayLoop} {...RACK.bayLoop} />;
  };
  const cordLoops = map(cord, renderCordLoop);
  const renderRowLabel = (index: number) => {
    const rowLabelY = bay(index, 0).y + 9;
    return (
      <text key={index} {...RACK.rowLabel} y={rowLabelY}>
        {panText(zigPan(index))}
      </text>
    );
  };
  const rowLabels = map(range(4), renderRowLabel);
  const renderColumnLabel = (index: number) => {
    const columnLabelX = bay(0, index).x + 6;
    return (
      <text key={index} x={columnLabelX} {...RACK.columnLabel}>
        {index}
      </text>
    );
  };
  const columnLabels = map(range(4), renderColumnLabel);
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
