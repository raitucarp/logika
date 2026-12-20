import { type SceneDot } from "./function-graph-scene-kit-parts";

export interface ClothSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly columns: string[];
  readonly rows: string[];
  readonly dots: SceneDot[];
  readonly title?: string;
  readonly columnFill?: (column: string) => string;
  readonly rowFill?: (row: string) => string;
}

export interface ColumnTagsProps {
  readonly columns: string[];
  readonly centerX: (column: string) => number;
  readonly y: number;
  readonly height: number;
  readonly columnFill: ((column: string) => string) | undefined;
}

export interface RowTagsProps {
  readonly rows: string[];
  readonly x: number;
  readonly centerY: (row: string) => number;
  readonly rowFill: ((row: string) => string) | undefined;
}
