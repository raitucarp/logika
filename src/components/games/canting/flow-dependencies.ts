import type { GameEvent, IsometricStage, Tweener } from "../engine";
import type { Scene } from "./scene";
import { type SessionState } from "./state";
import type { Labels, Specification } from "./types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly scene: () => Scene;
  /** Rebuild the workshop for the step now in play. */
  readonly rebuild: () => void;
  readonly alive: () => boolean;
}
