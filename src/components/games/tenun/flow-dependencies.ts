import type { GameEvent, IsometricStage, Tweener } from "../engine";
import type { OrderInformation } from "./order";
import type { Scene } from "./scene";
import { type SessionState } from "./state";
import type { Labels, Specification } from "./types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly information: OrderInformation[];
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}
