import type { NatValue, NatWindow } from "./function-kind-nat-math";

export interface RenderArrowPathInput {
  x: number;
  isInside: boolean;
  y: number;
}

export interface RenderArgumentNodeInput {
  x: number;
}

export interface FunctionKindNaturalStripProps {
  readonly win: NatWindow;
  readonly inputsLabel: string;
  readonly valuesLabel: string;
  readonly picked: number | null;
  readonly onPick: (y: number) => void;
}

export interface ValueNodeProps {
  readonly onPick: (y: number) => void;
  readonly value: NatValue;
  readonly picked: number | null;
}

export interface ArgumentNodeProps {
  readonly x: number;
}
