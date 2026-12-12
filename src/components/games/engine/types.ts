import type * as THREE from "three";
import type { GameLevel } from "@/data/games/types";

/** Brand inks shared by every isometric game (hex strings from `palette.json`). */
export interface GamePalette {
  paper: string;
  paperDeep: string;
  ink: string;
  inkSoft: string;
  soga: string;
  nila: string;
  gold: string;
  sage: string;
  clay: string;
  water: string;
  night: string;
}

export interface TileCoord {
  x: number;
  z: number;
}

export type FrameCallback = (dt: number, elapsed: number) => void;

export interface IsoStage {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  renderer: THREE.WebGLRenderer;
  /** Level content lives here; `clearRoot` empties and disposes it between levels. */
  root: THREE.Group;
  canvas: HTMLCanvasElement;
  palette: GamePalette;
  /** Frame subscription; returns an unsubscribe function. */
  onFrame: (cb: FrameCallback) => () => void;
  /** Frame the board: world-space centre on the ground plane and half-height in world units. */
  setView: (center: TileCoord, halfHeight: number) => void;
  /** First intersected object (walking up to the nearest ancestor with `userData.pick`). */
  pick: (clientX: number, clientY: number, targets?: THREE.Object3D[]) => THREE.Object3D | null;
  /** Point on the ground plane (y = height) under the pointer. */
  pickGround: (clientX: number, clientY: number, height?: number) => THREE.Vector3 | null;
  /** Integer tile under the pointer (tiles are centred on integer coordinates). */
  pickTile: (clientX: number, clientY: number) => TileCoord | null;
  clearRoot: () => void;
  dispose: () => void;
}

export interface StagePointer {
  kind: "down" | "move" | "up";
  clientX: number;
  clientY: number;
}

export interface HudItem {
  label: string;
  value: string;
  tone?: "default" | "good" | "warn" | "bad";
}

export type ToastTone = "good" | "bad" | "info";

export type GameEvent =
  | { type: "hud"; items: HudItem[] }
  | { type: "toast"; text: string; tone: ToastTone }
  | { type: "win"; stars: 1 | 2 | 3; note?: string }
  | { type: "lose"; reason: string };

export interface GameContext<Spec, Labels> {
  stage: IsoStage;
  level: GameLevel<Spec>;
  /** Game-specific in-world wording from the game's JSON (`labels`). */
  labels: Labels;
  emit: (event: GameEvent) => void;
}

export interface GameSession {
  dispose: () => void;
  onPointer?: (pointer: StagePointer) => void;
  onKey?: (key: string) => boolean | void;
}

export type GameModule<Spec, Labels> = (ctx: GameContext<Spec, Labels>) => GameSession;
