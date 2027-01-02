import { get, zipObject } from "lodash-es";
import type { CssVariableStyle } from "@/lib/css-variables";
import stagePalettes from "./stage-palettes.json";

/** The custom properties the `stage-wash` utility reads: its from, via and to colours, by day and by night. */
const DAY_VARIABLES = ["--stage-day-from", "--stage-day-via", "--stage-day-to"];
const NIGHT_VARIABLES = ["--stage-night-from", "--stage-night-via", "--stage-night-to"];

/** A stage's band tints, from, via and to, by day and by night. */
interface StageWash {
  readonly day: readonly string[];
  readonly night: readonly string[];
}

const STAGE_WASHES: Readonly<Record<string, StageWash>> = stagePalettes;

/** Paper brown, for a stage with no surveyed cover yet. */
const PAPER_WASH: StageWash = { day: ["#9a7b4f", "#9a7b4f", "#9a7b4f"], night: ["#4a3820", "#4a3820", "#4a3820"] };

/**
 * The inline style that gives a `stage-wash` band its stage's colours: the three colours that most colour the stage's
 * cover, as day and night tints. Surveyed by `scripts/palette/build-stage-palettes.mjs`.
 */
export const stageWashStyleOf = (partSlug: string): CssVariableStyle => {
  const { day, night } = get(STAGE_WASHES, [partSlug], PAPER_WASH);
  return { ...zipObject(DAY_VARIABLES, day), ...zipObject(NIGHT_VARIABLES, night) };
};
