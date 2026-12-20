import type * as THREE from "three";
import type { FlowDependencies } from "./flow";
import type { ToastTone } from "../engine/types";

export type Goods = "pala" | "cengkih" | "kayumanis" | "lada";

export interface WhenStuckInput {
  order: number;
}

export interface SailingDependencies extends FlowDependencies {
  readonly hud: () => void;
  readonly toast: (text: string, tone: ToastTone) => void;
  readonly penalize: (why: string, isCostly: boolean) => Promise<void>;
  readonly win: () => Promise<void>;
  readonly lose: (reason: string, wait?: number) => Promise<void>;
  readonly above: (anchor: THREE.Object3D | THREE.Vector3, y: number) => THREE.Vector3;
}
