import { match } from "ts-pattern";
import type { SchroederBernsteinBerthState } from "./schroeder-bernstein-plan";

export const BOAT_Y = 6;

export const BOX_WIDTH = 46;

export const FONT = 13;

const whenCrowded = () => ({
  stroke: "var(--accent-gold)",
  fill: "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))",
  dash: "",
});

const otherwiseOpenBerth = () => ({ stroke: "var(--accent-primary)", fill: "var(--bg-surface)", dash: "3 3" });

export const berthLook = (state: SchroederBernsteinBerthState, far: string) => {
  const whenTaken = () => ({ stroke: far, fill: `color-mix(in srgb, ${far} 22%, var(--bg-surface))`, dash: "" });
  const whenBeyond = () => ({ stroke: far, fill: `color-mix(in srgb, ${far} 10%, var(--bg-surface))`, dash: "4 3" });
  return match(state)
    .with("taken", whenTaken)
    .with("beyond", whenBeyond)
    .with("crowded", whenCrowded)
    .otherwise(otherwiseOpenBerth);
};
