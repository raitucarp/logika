import type * as THREE from "three";
import type { GameLevel } from "@/data/games/types";

/** Brand inks shared by every isometric game (hex strings from `palette.json`). */
export interface GamePalette {
  readonly paper: string;
  readonly paperDeep: string;
  readonly ink: string;
  readonly inkSoft: string;
  readonly soga: string;
  readonly nila: string;
  readonly gold: string;
  readonly sage: string;
  readonly clay: string;
  readonly water: string;
  readonly night: string;
}

export interface TileCoordinate {
  readonly x: number;
  readonly z: number;
}

export type FrameCallback = (deltaSeconds: number, elapsedSeconds: number) => void;

export interface IsometricStage {
  readonly scene: THREE.Scene;
  readonly camera: THREE.OrthographicCamera;
  readonly renderer: THREE.WebGLRenderer;
  /** Level content lives here; `clearRoot` empties and disposes it between levels. */
  readonly root: THREE.Group;
  readonly canvas: HTMLCanvasElement;
  readonly palette: GamePalette;
  /** Frame subscription; returns an unsubscribe function. */
  readonly onFrame: (callback: FrameCallback) => () => void;
  /** Frame the board: world-space centre on the ground plane and half-height in world units. */
  readonly setView: (center: TileCoordinate, halfHeight: number) => void;
  /**
   * First intersected object (walking up to the nearest ancestor with `userData.pick`). A finger that
   * lands on nothing may take a small target within 22 CSS px, but never one of two equally near
   * targets, so a quiz never answers for a child (`reach-choice.ts`).
   */
  readonly pick: (clientX: number, clientY: number, targets?: THREE.Object3D[]) => THREE.Object3D | null;
  /** Like `pick` without the touch floor: for boards that send a missed tap to the ground before any target. */
  readonly pickExact: (clientX: number, clientY: number, targets?: THREE.Object3D[]) => THREE.Object3D | null;
  /** Point on the ground plane (y = height) under the pointer. */
  readonly pickGround: (clientX: number, clientY: number, height?: number) => THREE.Vector3 | null;
  /** Integer tile under the pointer (tiles are centred on integer coordinates). */
  readonly pickTile: (clientX: number, clientY: number) => TileCoordinate | null;
  readonly clearRoot: () => void;
  /** Holds the frames until the graphics card is ready to draw what `root` now holds; resolves when it is. */
  readonly prepareLevel: () => Promise<void>;
  readonly dispose: () => void;
}

export interface StagePointer {
  readonly kind: "down" | "move" | "up";
  readonly clientX: number;
  readonly clientY: number;
}

/** The picture a counter wears over the board: a crate, a lamp per life, an hourglass, a pair of warehouses. */
export type HudIcon = "crate" | "lives" | "time" | "twins";

export interface HudItem {
  readonly label: string;
  readonly value: string;
  readonly tone?: "default" | "good" | "warn" | "bad";
  readonly icon?: HudIcon;
  /** For lives: how many the level began with, so the spent ones show as lamps gone out. */
  readonly total?: number;
}

export type ToastTone = "good" | "bad" | "info";

export type GameEvent =
  | { readonly type: "hud"; readonly items: readonly HudItem[] }
  | { readonly type: "toast"; readonly text: string; readonly tone: ToastTone }
  | { readonly type: "win"; readonly stars: 1 | 2 | 3; readonly note?: string }
  | { readonly type: "lose"; readonly reason: string };

export interface GameContext<Specification, Labels> {
  readonly stage: IsometricStage;
  readonly level: GameLevel<Specification>;
  /** Game-specific in-world wording from the game's JSON (`labels`). */
  readonly labels: Labels;
  readonly emit: (event: GameEvent) => void;
}

export interface GameSession {
  readonly dispose: () => void;
  readonly onPointer?: (pointer: StagePointer) => void;
  /** Returns true when the key was used, so the page does not scroll. */
  readonly onKey?: (key: string) => boolean | void;
}

export type GameModule<Specification, Labels> = (context: GameContext<Specification, Labels>) => GameSession;

/** One step back or forward, left or right. */
export type StepDirection = -1 | 1;

/** An action that only runs while the game accepts input; whatever it returns is ignored. */
export type GuardedAction = () => unknown;
