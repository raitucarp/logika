"use client";

import { useMemo, useState } from "react";
import { map, range, slice } from "lodash-es";
import type { CauSameConfig } from "@/data/schema/cauchy-lab";
import { fracText, showRat, toNum } from "./cau-rat";
import { term, terms } from "./cau-seq";
import { diffAt, judgeSame } from "./cau-same";
import { epsOf } from "./cau-window";
import { foundOf, padRange, type CauFound } from "./use-cau-window";

/** State of Lab 2: which pair of tunings, which ε, where ℓ is, and what the checker reads off them. */
export function useCauSame(config: CauSameConfig, mark: string) {
  const [pairIdx, setPairIdx] = useState(0);
  const [epsIdx, setEpsIdx] = useState(config.epsStart ?? 0);
  const [ellRaw, setEll] = useState(0);
  const [isZoomed, setZoom] = useState(false);
  const [probe, setProbe] = useState<number | null>(null);
  const [found, setFound] = useState<CauFound>("idle");

  const pair = config.pairs[pairIdx] ?? config.pairs[0];
  const last = pair.window ?? config.window;
  const maxEll = last - 2;
  const ell = Math.min(ellRaw, maxEll);
  const epsFrac = config.epsilons[epsIdx] ?? config.epsilons[0];
  const eps = useMemo(() => epsOf(epsFrac), [epsFrac]);
  const fs = useMemo(() => terms(pair.f, last), [pair, last]);
  const gs = useMemo(() => terms(pair.g, last), [pair, last]);
  const hs = useMemo(() => map(range(0, last + 1), (n) => diffAt(pair.f, pair.g, n)), [pair, last]);
  const result = useMemo(() => judgeSame(pair.f, pair.g, eps, ell, last), [pair, eps, ell, last]);

  const fNum = useMemo(() => map(fs, toNum), [fs]);
  const gNum = useMemo(() => map(gs, toNum), [gs]);
  const hNum = useMemo(() => map(hs, toNum), [hs]);
  const epsNum = toNum(eps);
  const tailH = slice(hNum, ell + 1);
  const top = isZoomed ? padRange([...slice(fNum, ell + 1), ...slice(gNum, ell + 1)], epsNum) : padRange([...fNum, ...gNum], 0.5);
  const bottom = isZoomed ? padRange([...tailH, epsNum, -epsNum], epsNum) : padRange([...hNum, epsNum, -epsNum], epsNum);
  const isBroken = result.status === "broken";

  const slots = {
    eps: fracText(eps),
    ell,
    n: result.n,
    fn: showRat(term(pair.f, result.n), mark),
    gn: showRat(term(pair.g, result.n), mark),
    h: showRat(result.h, mark),
    bound: result.bound ? showRat(result.bound, mark) : "",
    need: result.need ?? "",
    last,
  };
  const read = probe === null ? null : { n: probe, fn: showRat(fs[probe], mark), gn: showRat(gs[probe], mark), h: showRat(hs[probe], mark) };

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
    pair, pairIdx, epsIdx, ell, maxEll, last, isZoomed, probe, found, result, slots, read,
    top: { f: fNum, g: gNum, range: top },
    bottom: {
      h: hNum,
      range: bottom,
      band: { lo: -epsNum, hi: epsNum, isOk: !isBroken && result.status !== "beyond" },
      pair: isBroken ? { m: result.n, vm: hNum[result.n], n: result.n, vn: hNum[result.n] } : null,
    },
    choosePair: (i: number) => { setPairIdx(i); reset(); },
    chooseEps: (i: number) => { setEpsIdx(i); setFound("idle"); },
    setEll: (v: number) => { setEll(Math.max(0, Math.min(maxEll, v))); setFound("idle"); },
    toggleZoom: () => setZoom((wasZoomed) => !wasZoomed),
    setProbe,
    find,
  };
}
