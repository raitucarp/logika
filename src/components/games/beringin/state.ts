import type * as THREE from "three";
import type { GameEvent, HudItem, IsometricStage, Tweener } from "../engine";
import type { PanelContent } from "./panel";
import type { Scene } from "./scene";
import type { Tree } from "./tree";
import type { Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";

/** Shared session state, what the pointer can reach, and the contract every phase of a level keeps. */

export interface Target {
  readonly knot?: string;
  readonly seed?: string;
  readonly ghost?: string;
  readonly twig?: string;
  readonly soil?: boolean;
  readonly button?: string;
  readonly kid?: number;
  readonly reveal?: number;
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.knot === otherTarget.knot &&
  target.seed === otherTarget.seed &&
  target.ghost === otherTarget.ghost &&
  target.twig === otherTarget.twig &&
  target.soil === otherTarget.soil &&
  target.button === otherTarget.button &&
  target.kid === otherTarget.kid &&
  target.reveal === otherTarget.reveal;

export interface SessionState {
  blessings: number;
  /** Mistakes (each cost a blessing) and wasted growth (no blessing lost); both lower the stars. */
  mistakes: number;
  waste: number;
  hover: Target | null;
  isBusy: boolean;
  isDone: boolean;
  /** The tarombo as it stands now (read by the task phase after growing or pruning). */
  tree: Tree;
  /** The phase in play, and what each phase has done so far (kept when the alaman is rebuilt for a turned screen). */
  step: number;
  readonly memo: Record<string, unknown>;
}

type MakeFunction<Value extends object> = () => Value;

/** A phase's own record in the session, made on first use and kept across rebuilds. */
export function kept<Value extends object>(state: SessionState, key: string, make: MakeFunction<Value>): Value {
  const { memo } = state;
  if (!(key in memo)) memo[key] = make();
  return memo[key] as Value;
}

export interface Context {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly toast: (text: string, tone: ToastTone) => void;
  /** A mistake explained by the concept: costs a blessing (the level is lost when none remain). */
  readonly penalize: (why: string) => void;
  /** Wasted growth: a fault for the stars, no blessing lost. */
  readonly waste: (why: string) => void;
  /** Re-send the HUD and redraw the panel and the board after any change. */
  readonly changed: () => void;
  /** The phase is complete: the next one starts, or the level is won. */
  readonly finish: () => void;
  readonly lose: (reason: string) => void;
  readonly alive: () => boolean;
}

export interface Phase {
  readonly enter: () => void;
  /** Rebuild this phase's pieces from its record (the alaman was rebuilt mid-phase). */
  readonly resume: () => void;
  /** True while an animation of the phase is under way (no rebuild then). */
  readonly busy?: () => boolean;
  readonly tap: (target: Target | null) => void;
  /** Long explanation of what the pointer reaches (shown as a toast). */
  readonly note: (target: Target) => string | null;
  readonly key: (pressedKey: string) => boolean;
  readonly hud: () => HudItem[];
  readonly panel: () => PanelContent;
  /** Bring the 3D pieces in step with the phase state. */
  readonly synchronize: () => void;
  /** Where the hover ring goes for a target (null: no ring). */
  readonly ring: (target: Target) => { readonly at: THREE.Vector3; readonly size: number } | null;
}
