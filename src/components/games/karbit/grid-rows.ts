import { Dimensions, PlanChoice, screenY, SIZE } from "./plan-sizes";

export interface GridRowsContext {
  textScale: PlanChoice["textScale"];
  isCompact: PlanChoice["isCompact"];
  deltaX: number;
  rows: Dimensions["rows"];
}

export const createGridRows = ({ textScale, isCompact, deltaX, rows }: GridRowsContext) => {
  const rowHeight = Math.max(0.5, (SIZE.lamp * textScale * (isCompact ? 1.1 : 1.25) + 0.1) / screenY);

  const lampRadius = Math.min(deltaX * 0.42, Math.max(0.22, SIZE.lamp * textScale * 0.62));

  const gridY0 = 0.3 + rowHeight / 2;

  const rowY = (rowIndex: number) => gridY0 + (rows - 1 - rowIndex) * rowHeight;

  const columnHeadY = gridY0 + rows * rowHeight;

  const gridTop = columnHeadY + rowHeight / 2;

  return { rowHeight, lampRadius, rowY, columnHeadY, gridTop };
};
