import * as THREE from "three";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { type Tile } from "./board-tiles";
import { type SceneHandles } from "./scene";
import { type SessionState } from "./state";
import type { Labels, Specification } from "./types";

export interface BurstOverCropInput {
  at: Tile;
}

export interface SpreadSheetInput {
  radius: THREE.IUniform;
  reach: number;
}

export interface DrainSheetInput {
  radius: THREE.IUniform;
}

export interface RemoveSheetInput {
  sheet: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
}

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: SceneHandles;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly alive: () => boolean;
}
