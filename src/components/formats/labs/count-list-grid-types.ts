import type { CountHouse } from "@/data/schema/cantor-lab";
import { type Grid, type Members } from "./count-math";

export interface CountListGridProps {
  readonly houses: CountHouse[];
  readonly grid: Grid;
  readonly bar: Members;
  readonly built: number;
  readonly compare: number | null;
  readonly cornerLabel: string;
  readonly listName: string;
  readonly barName: string;
  readonly onToggle: (x: number, y: number) => void;
  readonly onPickRow: (x: number) => void;
}

export interface BarRowProps {
  readonly bar: Members;
  readonly built: number;
  readonly barName: string;
}

export interface ListRowProps {
  readonly onPickRow: (x: number) => void;
  readonly x: number;
  readonly row: boolean[];
  readonly onToggle: (x: number, y: number) => void;
  readonly houses: CountHouse[];
  readonly compare: number | null;
  readonly differ: number[];
  readonly listName: string;
}
