import * as THREE from "three";
import type { TabTone, ButtonId } from "./card";

export type BandIndex = 0 | 1 | 2;

export interface CreateTabSpriteInput {
  text: string;
  tone: TabTone;
  index: number;
}

export type RowIndex = 0 | 1;

export interface CreateButtonInput {
  text: string;
  id: ButtonId;
}

export interface PanelHeld {
  tabsKey: string;
  restKey: string;
  tabs: THREE.Sprite[];
  rest: THREE.Sprite[];
}

export interface Size {
  readonly width: number;
  readonly height: number;
}
