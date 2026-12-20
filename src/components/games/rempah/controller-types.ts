import type { GameEvent } from "../engine";
import { type SessionState } from "./state";
import type { Flow } from "./flow";
import type { Labels, Specification } from "./types";

export interface WhenWithHarbourInput {
  harbour: string;
}

export interface WhenWithCardInput {
  card: number;
}

export interface WhenWithReportInput {
  report: number;
}

export interface WhenWithTabInput {
  tab: number;
}

export interface WhenWithNoteInput {
  note: string;
}

export interface ControllerDependencies {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly flow: () => Flow;
}
