"use client";

import { useMemo, useState } from "react";
import { map, max, min, slice } from "lodash-es";
import type { CauWindowConfig } from "@/data/schema/cauchy-lab";
import { fracText, showRat, toNum } from "./cau-rat";
import { term, terms } from "./cau-seq";
import { epsOf, judgeWindow } from "./cau-window";

/** What the last press of “find ℓ” said: nothing yet, an ℓ in view, an ℓ past the view, or no ℓ at all. */
export type CauFound = "idle" | "need" | "far" | "never";

/** What “find ℓ” says about the least ℓ that works, with ℓ up to `maxEll` in view. */
export const foundOf = (need: number | null, maxEll: number): CauFound => {
  if (need === null) return "never";
  return need > maxEll ? "far" : "need";
};

/** A value range padded a little on both sides (and opened up when it is a single point). */
export function padRange(values: number[], minSpan: number) {
  const lo = min(values) ?? 0;
  const hi = max(values) ?? 1;
  const span = Math.max(hi - lo, minSpan);
  const centre = (lo + hi) / 2;
  return { lo: centre - span * 0.58, hi: centre + span * 0.58 };
}

/** State of Lab 1: which sequence, which ε, where ℓ is, and everything the bench reads off them. */
export function useCauWindow(config: CauWindowConfig, mark: string) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [epsIdx, setEpsIdx] = useState(config.epsStart ?? 0);
  const [ellRaw, setEll] = useState(0);
  const [isZoomed, setZoom] = useState(false);
  const [probe, setProbe] = useState<number | null>(null);
  const [found, setFound] = useState<CauFound>("idle");

  const preset = config.presets[presetIdx] ?? config.presets[0];
  const last = preset.window ?? config.window;
  const maxEll = last - 2;
  const ell = Math.min(ellRaw, maxEll);
  const epsFrac = config.epsilons[epsIdx] ?? config.epsilons[0];
  const eps = useMemo(() => epsOf(epsFrac), [epsFrac]);
  const values = useMemo(() => terms(preset.seq, last), [preset, last]);
  const result = useMemo(() => judgeWindow(preset.seq, eps, ell, last), [preset, eps, ell, last]);

  const nums = useMemo(() => map(values, toNum), [values]);
  const tail = slice(nums, ell + 1);
  const tailLo = min(tail) ?? 0;
  const epsNum = toNum(eps);
  const yRange = isZoomed ? padRange([...tail, tailLo + epsNum], epsNum) : padRange(nums, Math.max(epsNum, 0.5));
  const isBroken = result.status === "broken";

  const slots = {
    eps: fracText(eps),
    ell,
    m: result.m,
    n: result.n,
    fm: showRat(term(preset.seq, result.m), mark),
    fn: showRat(term(preset.seq, result.n), mark),
    diff: showRat(result.diff, mark),
    spread: showRat(result.spread, mark),
    bound: result.bound ? showRat(result.bound, mark) : "",
    need: result.need ?? "",
    last,
  };

  const reset = () => {
    setEll(0);
    setFound("idle");
    setProbe(null);
  };
  const find = () => {
    const need = result.need;
    setFound(foundOf(need, maxEll));
    if (need !== null && need <= maxEll) setEll(need);
  };

  return {
    preset, presetIdx, epsIdx, ell, maxEll, last, isZoomed, probe, found, values, result, slots,
    chart: {
      values: nums,
      range: yRange,
      band: { lo: tailLo, hi: tailLo + epsNum, isOk: !isBroken && result.status !== "beyond" },
      pair: isBroken ? { m: result.m, vm: nums[result.m], n: result.n, vn: nums[result.n] } : null,
    },
    choosePreset: (i: number) => { setPresetIdx(i); reset(); },
    chooseEps: (i: number) => { setEpsIdx(i); setFound("idle"); },
    setEll: (v: number) => { setEll(Math.max(0, Math.min(maxEll, v))); setFound("idle"); },
    toggleZoom: () => setZoom((wasZoomed) => !wasZoomed),
    setProbe,
    find,
  };
}
