import { type StageLabels } from "./stage-kit";

export interface RenderPairCellInput {
  index: number;
  x: string;
  y: string;
  column: number;
  row: number;
}

export interface ColumnTagsProps {
  readonly secondSet: string[];
  readonly x0: number;
  readonly cellWidth: number;
  readonly y0: number;
}

export interface RowTagsProps {
  readonly firstSet: string[];
  readonly x0: number;
  readonly y0: number;
  readonly cellHeight: number;
  readonly labels: StageLabels;
}
