import type { PadLook } from "./pieces-pad";

export type Choice = "pair" | "flip" | "bare";

export type Index = 0 | 1 | 2;

export interface SynchronizePadInput {
  setLook: (look: PadLook, isCovered: boolean) => void;
}

export interface SetFilledInput {
  setFilled: (isOn: boolean) => void;
}
