import type { CellLook } from "./bank";
import type { KeyDefinition } from "./keypad";
import type * as THREE from "three";

export interface RefreshSeatInput {
  setNumber: (text: string) => void;
  setRower: (color: string | null) => void;
  setItem: (text: string, color: string) => void;
  setRing: (color: string | null) => void;
}

export interface RefreshBankCellInput {
  id: string;
  setText: (newText: string) => void;
  setLook: (look: CellLook) => void;
  setWaiting: (isOn: boolean) => boolean;
}

export interface RefreshKeyInput {
  definition: KeyDefinition;
  group: THREE.Group;
  setEnabled: (isOn: boolean) => void;
  setHot: (isOn: boolean) => boolean;
}

export interface StrokeRowerInput {
  pose: (deltaSeconds: number, phase: number) => void;
}
