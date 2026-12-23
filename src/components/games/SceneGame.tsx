"use client";

import React, { lazy } from "react";
import { match } from "ts-pattern";
import type { SceneGameProps } from "./scene-game";
import type { SceneEngine } from "./scene-games";

interface SceneGameSelection extends SceneGameProps {
  readonly engine: SceneEngine;
}

const loadHarbourGame = () => import("./harbour/HarbourGame");
/** Each scene game's code, three.js included, is only downloaded on its own page. */
const HarbourGame = lazy(loadHarbourGame);

/** The scene game of an engine. */
export function SceneGame({ engine, ...props }: SceneGameSelection) {
  const whenHarbour = () => <HarbourGame {...props} />;
  return match(engine).with("dermaga", whenHarbour).exhaustive();
}
