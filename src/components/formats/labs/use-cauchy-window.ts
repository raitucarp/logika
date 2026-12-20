"use client";

import { useMemo, useState } from "react";
import { map, max, min, slice } from "lodash-es";
import type { CauchyWindowConfiguration } from "@/data/schema/cauchy-lab";
import { fractionText, showRational, toNumber } from "./cauchy-rational";
import { term, terms } from "./cauchy-sequence";
import { epsilonOf, judgeWindow } from "./cauchy-window";

/** What the last press of “find ℓ” said: nothing yet, an ℓ in view, an ℓ past the view, or no ℓ at all. */
export type CauchyFound = "idle" | "need" | "far" | "never";

/** What “find ℓ” says about the least ℓ that works, with ℓ up to `maxEll` in view. */
export const foundOf = (need: number | null, maxLimit: number): CauchyFound => {
  if (need === null) return "never";
  return need > maxLimit ? "far" : "need";
};

/** A value range padded a little on both sides (and opened up when it is a single point). */
export function padRange(values: number[], minSpan: number) {
  const low = min(values) ?? 0;
  const high = max(values) ?? 1;
  const span = Math.max(high - low, minSpan);
  const centre = (low + high) / 2;
  return { low: centre - span * 0.58, high: centre + span * 0.58 };
}

const toggleZoomForToggleZoom = (wasZoomed: boolean) => !wasZoomed;

/** State of Lab 1: which sequence, which ε, where ℓ is, and everything the bench reads off them. */
export function useCauchyWindow(configuration: CauchyWindowConfiguration, mark: string) {
  const [presetIndex, setPresetIndex] = useState(0);
  const [epsilonIndex, setEpsilonIndex] = useState(configuration.epsilonStart ?? 0);
  const [limitRaw, setLimit] = useState(0);
  const [isZoomed, setZoom] = useState(false);
  const [probe, setProbe] = useState<number | null>(null);
  const [found, setFound] = useState<CauchyFound>("idle");

  const preset = configuration.presets[presetIndex] ?? configuration.presets[0];
  const last = preset.window ?? configuration.window;
  const maxLimit = last - 2;
  const limit = Math.min(limitRaw, maxLimit);
  const epsilonFraction = configuration.epsilons[epsilonIndex] ?? configuration.epsilons[0];
  const epsilon = useMemo(() => epsilonOf(epsilonFraction), [epsilonFraction]);
  const values = useMemo(() => terms(preset.sequence, last), [preset, last]);
  const result = useMemo(() => judgeWindow(preset.sequence, epsilon, limit, last), [preset, epsilon, limit, last]);

  const numbers = useMemo(() => map(values, toNumber), [values]);
  const tail = slice(numbers, limit + 1);
  const tailLow = min(tail) ?? 0;
  const epsilonNumber = toNumber(epsilon);
  const yRange = isZoomed
    ? padRange([...tail, tailLow + epsilonNumber], epsilonNumber)
    : padRange(numbers, Math.max(epsilonNumber, 0.5));
  const isBroken = result.status === "broken";

  const slots = {
    eps: fractionText(epsilon),
    ell: limit,
    m: result.firstIndex,
    n: result.secondIndex,
    fm: showRational(term(preset.sequence, result.firstIndex), mark),
    fn: showRational(term(preset.sequence, result.secondIndex), mark),
    diff: showRational(result.difference, mark),
    spread: showRational(result.spread, mark),
    bound: result.bound ? showRational(result.bound, mark) : "",
    need: result.need ?? "",
    last,
  };

  const reset = () => {
    setLimit(0);
    setFound("idle");
    setProbe(null);
  };
  const find = () => {
    const need = result.need;
    setFound(foundOf(need, maxLimit));
    if (need !== null && need <= maxLimit) setLimit(need);
  };

  return {
    preset,
    presetIndex,
    epsilonIndex,
    ell: limit,
    maxLimit,
    last,
    isZoomed,
    probe,
    found,
    values,
    result,
    slots,
    chart: {
      values: numbers,
      range: yRange,
      band: { low: tailLow, high: tailLow + epsilonNumber, isOk: !isBroken && result.status !== "beyond" },
      pair: isBroken
        ? {
            firstIndex: result.firstIndex,
            firstValue: numbers[result.firstIndex],
            secondIndex: result.secondIndex,
            secondValue: numbers[result.secondIndex],
          }
        : null,
    },
    choosePreset: (index: number) => {
      setPresetIndex(index);
      reset();
    },
    chooseEpsilon: (index: number) => {
      setEpsilonIndex(index);
      setFound("idle");
    },
    setLimit: (nextLimit: number) => {
      setLimit(Math.max(0, Math.min(maxLimit, nextLimit)));
      setFound("idle");
    },
    toggleZoom: () => setZoom(toggleZoomForToggleZoom),
    setProbe,
    find,
  };
}
