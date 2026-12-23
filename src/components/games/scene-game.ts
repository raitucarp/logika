import type { RefObject } from "react";
import type { GameDefinition } from "@/data/games/types";
import type { GameEvent } from "./engine/types";

/**
 * A game drawn as a React Three Fiber scene on the Realisme Daluang stage, instead of an imperative engine module. The
 * shell keeps the board, the chips, the result card and the keys; the scene game draws the level and plays it.
 */

/** What the board hands to the scene game's keyboard. */
export interface GameControls {
  /** Returns true when the key was used, so the page does not scroll. */
  readonly onKey: (key: string) => boolean;
}

export interface SceneGameProps {
  readonly game: GameDefinition;
  readonly levelIndex: number;
  /** Bumped to restart the current level. */
  readonly runId: number;
  /** Briefings and results pause play; the level stays drawn behind them. */
  readonly isActive: boolean;
  readonly onEvent: (event: GameEvent) => void;
  readonly controlsRef: RefObject<GameControls | null>;
}
