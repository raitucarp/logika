import { includes } from "lodash-es";
import type { GameDefinition } from "@/data/games/types";

export type GameEngine = GameDefinition["engine"];

/** Games rebuilt as React Three Fiber scenes; every other engine still runs on the old imperative stage. */
const SCENE_ENGINES = ["dermaga"] as const;
export type SceneEngine = (typeof SCENE_ENGINES)[number];
export type StageEngine = Exclude<GameEngine, SceneEngine>;

export const isSceneEngine = (engine: GameEngine): engine is SceneEngine => includes(SCENE_ENGINES, engine);
