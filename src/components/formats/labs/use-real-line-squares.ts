"use client";

import { useMemo, useState } from "react";
import { clamp, findIndex } from "lodash-es";
import type { RealLineSquaresConfiguration } from "@/data/schema/real-line-lab";
import { canDescend, descend, descent, squares } from "./real-line-math";

interface IsFloorSideAndPanelSideInput {
  floorSide: number;
  panelSide: number;
}

interface Pair {
  readonly floorSide: number;
  readonly panelSide: number;
}

const updateNow = (current: Pair) =>
  canDescend(current.floorSide, current.panelSide) ? descend(current.floorSide, current.panelSide) : current;

/** State of Lab 1: the chosen floor and panels, where the descent started, and the pair now on the board. */
export function useRealLineSquares(configuration: RealLineSquaresConfiguration) {
  const first = configuration.presets[0] ?? { floorSide: 7, panelSide: 5 };
  const [start, setStart] = useState<Pair>({ floorSide: first.floorSide, panelSide: first.panelSide });
  const [now, setNow] = useState<Pair>({ floorSide: first.floorSide, panelSide: first.panelSide });
  const trail = useMemo(() => descent(start.floorSide, start.panelSide), [start]);
  const isFloorSideAndPanelSide = ({ floorSide, panelSide }: IsFloorSideAndPanelSideInput) =>
    floorSide === now.floorSide && panelSide === now.panelSide;
  const at = findIndex(trail, isFloorSideAndPanelSide);

  const choose = (floorSide: number, panelSide: number) => {
    const clampedFloorSide = clamp(
      Math.round(floorSide),
      configuration.floorSideRange.min,
      configuration.floorSideRange.max
    );
    const pair = { floorSide: clampedFloorSide, panelSide: clamp(Math.round(panelSide), 1, clampedFloorSide) };
    setStart(pair);
    setNow(pair);
  };

  return {
    start,
    now,
    picture: squares(now.floorSide, now.panelSide),
    trail,
    at,
    canStep: canDescend(now.floorSide, now.panelSide),
    setFloorSide: (floorSide: number) => choose(floorSide, now.panelSide),
    setPanelSide: (panelSide: number) => choose(now.floorSide, panelSide),
    choose,
    step: () => setNow(updateNow),
    reset: () => setNow(start),
  };
}
