import type { SchroederBernsteinBerthState } from "./schroeder-bernstein-plan";
import { type Element } from "./schroeder-bernstein-math";

export interface BeyondBerthProps {
  readonly beyondIndex: number;
  readonly beyondX: (index: number) => number;
  readonly beyondMark: string;
  readonly far: string;
  readonly target: Element;
}

export interface BerthMarkProps {
  readonly state: SchroederBernsteinBerthState;
  readonly far: string;
  readonly berthIndex: number;
  readonly emptyMark: string;
  readonly berth: Element;
}

export interface BoatMarkProps {
  readonly onBoat: ((index: number) => void) | undefined;
  readonly boatIndex: number;
  readonly own: string;
  readonly boat: Element;
}
