import type { GameEvent, Tweener } from "../engine";
import { type SceneHandles } from "./scene";
import { type SessionState } from "./state";
import type { View } from "./view";
import type { Labels, Specification } from "./types";

export interface WhenWithSignInput {
  sign: string;
}

export interface WhenWithCabInput {
  cab: string;
}

export interface WhenWithItemInput {
  item: string;
}

export interface WhenWithSpotInput {
  spot: number;
}

export interface WhenWithActionInput {
  action: "check" | "declare";
}

export interface ControllerDependencies {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly scene: SceneHandles;
  readonly view: View;
  readonly tween: Tweener;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly flow: { readonly check: () => Promise<void>; readonly declare: (id: string) => unknown };
}

export type Action = "check" | "declare";
