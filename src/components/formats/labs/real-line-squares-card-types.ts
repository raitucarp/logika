import type { RealLineLegend, RealLineSquaresConfiguration } from "@/data/schema/real-line-lab";
import { type Squares } from "./real-line-math";

export type Kind = "floor" | "firstPanel" | "secondPanel" | "overlap" | "uncovered";

export interface SliderProps {
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly value: number;
  readonly onChange: (nextValue: number) => void;
}

export interface RealLineLegendRowProps {
  readonly legend: RealLineLegend;
}

export interface SquaresBoardProps {
  readonly configuration: RealLineSquaresConfiguration;
  readonly picture: Squares;
}

export interface RealLineSquaresCardProps {
  readonly configuration: RealLineSquaresConfiguration;
}
