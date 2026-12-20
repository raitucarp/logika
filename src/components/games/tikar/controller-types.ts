import type { Tweener } from "../engine";
import { type SessionState } from "./state";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import type { Labels, Specification } from "./types";

/** Player intents: hover, pick a tool, dye or unpick a crossing, move the keyboard cursor. */
export interface ControllerDependencies {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly scene: Scene;
  readonly tween: Tweener;
  readonly flow: () => Flow;
}
