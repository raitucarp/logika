import type * as THREE from "three";
import type { GameEvent, HudItem, IsoStage, Tweener } from "../engine";
import type { PanelContent } from "./panel";
import type { Scene } from "./scene";
import type { Tree } from "./tree";
import type { Labels, Spec } from "./types";

/** Shared session state, what the pointer can reach, and the contract every phase of a level keeps. */

export interface Target {
  knot?: string;
  seed?: string;
  ghost?: string;
  twig?: string;
  soil?: boolean;
  button?: string;
  kid?: number;
  reveal?: number;
}

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a &&
  !!b &&
  a.knot === b.knot &&
  a.seed === b.seed &&
  a.ghost === b.ghost &&
  a.twig === b.twig &&
  a.soil === b.soil &&
  a.button === b.button &&
  a.kid === b.kid &&
  a.reveal === b.reveal;

export interface SessionState {
  blessings: number;
  /** Mistakes (each cost a blessing) and wasted growth (no blessing lost); both lower the stars. */
  mistakes: number;
  waste: number;
  hover: Target | null;
  busy: boolean;
  done: boolean;
  /** The tarombo as it stands now (read by the task phase after growing or pruning). */
  tree: Tree;
  /** The phase in play, and what each phase has done so far (kept when the alaman is rebuilt for a turned screen). */
  step: number;
  memo: Record<string, unknown>;
}

/** A phase's own record in the session, made on first use and kept across rebuilds. */
export function kept<T extends object>(state: SessionState, key: string, make: () => T): T {
  if (!(key in state.memo)) state.memo[key] = make();
  return state.memo[key] as T;
}

export interface Ctx {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: Scene;
  state: SessionState;
  emit: (e: GameEvent) => void;
  toast: (text: string, tone: "good" | "bad" | "info") => void;
  /** A mistake explained by the concept: costs a blessing (the level is lost when none remain). */
  penalize: (why: string) => void;
  /** Wasted growth: a fault for the stars, no blessing lost. */
  waste: (why: string) => void;
  /** Re-send the HUD and redraw the panel and the board after any change. */
  changed: () => void;
  /** The phase is complete: the next one starts, or the level is won. */
  finish: () => void;
  lose: (reason: string) => void;
  alive: () => boolean;
}

export interface Phase {
  enter: () => void;
  /** Rebuild this phase's pieces from its record (the alaman was rebuilt mid-phase). */
  resume: () => void;
  /** True while an animation of the phase is under way (no rebuild then). */
  busy?: () => boolean;
  tap: (t: Target | null) => void;
  /** Long explanation of what the pointer reaches (shown as a toast). */
  note: (t: Target) => string | null;
  key: (k: string) => boolean;
  hud: () => HudItem[];
  panel: () => PanelContent;
  /** Bring the 3D pieces in step with the phase state. */
  sync: () => void;
  /** Where the hover ring goes for a target (null: no ring). */
  ring: (t: Target) => { at: THREE.Vector3; size: number } | null;
}
