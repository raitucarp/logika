export interface RenderFractionMarkInput {
  numerator: number;
  denominator: number;
  at: number;
  isBound: boolean;
  row: number;
}

export interface AxisTicksProps {
  readonly xOf: (number: number) => number;
  readonly high: number;
  readonly low: number;
}

export interface FractionMarksProps {
  readonly frame: number;
  readonly low: number;
  readonly high: number;
  readonly xOf: (number: number) => number;
}
