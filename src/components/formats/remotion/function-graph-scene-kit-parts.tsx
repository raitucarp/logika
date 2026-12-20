"use client";

import { map, split, trim, zip } from "lodash-es";
import type { StageLabels } from "./stage-kit";

export const FUNCTION_GRAPH_VIEW = "0 0 880 330";

export const HUE = {
  cloth: "#F3E7CC",
  line: "rgba(122,90,50,0.45)",
  wax: "#3B2A7A",
  warn: "#F06449",
  gold: "#EBC163",
  teal: "#49B6C6",
  ink: "#F6F0E4",
  brown: "#9C6B3C",
};

export const list = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), trim);

const createDot = ([x, y]: [string | undefined, string | undefined]) => ({ x: x ?? "", y: y ?? "" });

/** Domain, codomain and the values f(x) of the running example, read from the stage labels. */
export function exampleOf(labels: StageLabels) {
  const columns = list(labels.domain, "j,b,h,k");
  const rows = list(labels.codomain, "n,s,m");
  const values = list(labels.values, "n,m,m,n");
  const dots = map(zip(columns, values), createDot);
  return { columns, rows, dots };
}

export interface SceneDot {
  readonly x: string;
  readonly y: string;
  /** Appearance 0 → 1. */
  readonly progress: number;
  readonly tone?: "wax" | "warn" | "ghost";
}
