import type { Actions } from "./actions";
import type { Audit } from "./audit";
import type { Flow } from "./flow";
import type { Outcome } from "./outcome";
import type { SessionState } from "./session-types";
import { type Reasons } from "./text";
import type { Labels, Specification } from "./types";

export interface WhenWithFigureInput {
  figure: string;
}

export interface WhenWithPlotInput {
  plot: number;
}

export interface WhenWithLineInput {
  line: number;
}

export interface WhenWithDeclareInput {
  declare: number;
}

/**
 * Player intents. Click a villager to take them in hand, then a house (or
 * one of its people) to move them in, or an empty plot to build a new
 * house for them. Click a house, then another house, to merge the two
 * families. Click a testimony to strike it as a lie, the elder to call the
 * council (or to stamp a proposal as valid), a numbered roof bundle to
 * order roofs. Hovering explains what is under the pointer.
 */
export interface ControllerDependencies {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly reasons: Reasons;
  readonly out: Outcome;
  readonly flow: Flow;
  readonly audit: Audit;
  readonly actions: Actions;
  readonly refresh: () => void;
}
