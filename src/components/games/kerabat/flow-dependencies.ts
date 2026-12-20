import type { IsometricStage, Tweener } from "../engine";
import type { Outcome } from "./outcome";
import type { Scene } from "./scene";
import { type SessionState } from "./session-types";
import { type Reasons } from "./text";
import type { Labels, Specification } from "./types";

/** The council, struck lies, counted classes, arriving news, and villages that can no longer be put right. */
export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly out: Outcome;
  readonly reasons: Reasons;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}
