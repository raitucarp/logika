"use client";

import { flatMap, map, range } from "lodash-es";
import { COLUMN_HEAD_LOOK, DIKE_LOOK, DIKE_MARGIN, FieldTitle, ROW_HEAD_LOOK } from "./zig-field-parts";
import { PanLook, PanSvg } from "./zig-field-pan";
import * as Drawing from "@/components/ui/Drawing";

interface RenderPanCellInput {
  row: number;
  column: number;
}

interface FieldSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly rows: number;
  readonly columns: number;
  readonly look: (row: number, column: number) => PanLook;
  readonly rowLabels?: string[];
  readonly columnLabels?: string[];
  readonly fontSize?: number;
  readonly title?: string;
}

/** A corner of the salt field: earthen dikes, brine pans that whiten into salt, row heads on the left and column heads on top. */
export function FieldSvg({
  x,
  y,
  cell,
  rows,
  columns,
  look,
  rowLabels,
  columnLabels,
  fontSize = 15,
  title,
}: FieldSvgProps) {
  const rowTexts = rowLabels ?? map(range(rows), String);
  const columnTexts = columnLabels ?? map(range(columns), String);
  const createPan = (row: number) => {
    const describePan = (column: number) => ({ row, column });
    return map(range(columns), describePan);
  };
  const pans = flatMap(range(rows), createPan);
  const titleX = x + (columns * cell) / 2;
  const titleY = y - 34;
  const columnHeadY = y - 12;
  const rowHeadX = x - 12;
  const dikeBox = {
    x: x - DIKE_MARGIN,
    y: y - DIKE_MARGIN,
    width: columns * cell + 2 * DIKE_MARGIN,
    height: rows * cell + 2 * DIKE_MARGIN,
  };
  const renderColumnHead = (columnText: string, index: number) => {
    const headX = x + index * cell + cell / 2;
    return (
      <Drawing.Text key={index} x={headX} y={columnHeadY} {...COLUMN_HEAD_LOOK}>
        {columnText}
      </Drawing.Text>
    );
  };

  const columnHeads = map(columnTexts, renderColumnHead);
  const renderRowHead = (rowText: string, index: number) => {
    const headY = y + index * cell + cell / 2 + 5;
    return (
      <Drawing.Text key={index} x={rowHeadX} y={headY} {...ROW_HEAD_LOOK}>
        {rowText}
      </Drawing.Text>
    );
  };
  const rowHeads = map(rowTexts, renderRowHead);
  const renderPanCell = ({ row, column }: RenderPanCellInput) => {
    const panKey = `${row},${column}`;
    const panX = x + column * cell;
    const panY = y + row * cell;
    return <PanSvg key={panKey} x={panX} y={panY} cell={cell} fontSize={fontSize} look={look(row, column)} />;
  };
  const panCells = map(pans, renderPanCell);
  return (
    <Drawing.Group>
      <FieldTitle x={titleX} y={titleY} title={title} />
      <Drawing.Rectangle {...dikeBox} {...DIKE_LOOK} />
      {columnHeads}
      {rowHeads}
      {panCells}
    </Drawing.Group>
  );
}
