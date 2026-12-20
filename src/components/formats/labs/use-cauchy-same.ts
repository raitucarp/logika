"use client";

import { useMemo, useState } from "react";
import { map, range, slice } from "lodash-es";
import type { CauchySameConfiguration } from "@/data/schema/cauchy-lab";
import { fractionText, showRational, toNumber } from "./cauchy-rational";
import { term, terms } from "./cauchy-sequence";
import { differenceAt, judgeSame } from "./cauchy-same";
import { epsilonOf } from "./cauchy-window";
import { foundOf, padRange, type CauchyFound } from "./use-cauchy-window";

const toggleZoomForToggleZoom = (wasZoomed: boolean) => !wasZoomed;

/** State of Lab 2: which pair of tunings, which ε, where ℓ is, and what the checker reads off them. */
export function useCauchySame(configuration: CauchySameConfiguration, mark: string) {
  const [pairIndex, setPairIndex] = useState(0);
  const [epsilonIndex, setEpsilonIndex] = useState(configuration.epsilonStart ?? 0);
  const [limitRaw, setLimit] = useState(0);
  const [isZoomed, setZoom] = useState(false);
  const [probe, setProbe] = useState<number | null>(null);
  const [found, setFound] = useState<CauchyFound>("idle");

  const pair = configuration.pairs[pairIndex] ?? configuration.pairs[0];
  const last = pair.window ?? configuration.window;
  const maxLimit = last - 2;
  const limit = Math.min(limitRaw, maxLimit);
  const epsilonFraction = configuration.epsilons[epsilonIndex] ?? configuration.epsilons[0];
  const epsilon = useMemo(() => epsilonOf(epsilonFraction), [epsilonFraction]);
  const firstTerms = useMemo(() => terms(pair.firstSequence, last), [pair, last]);
  const secondTerms = useMemo(() => terms(pair.secondSequence, last), [pair, last]);
  const differences = useMemo(() => {
    const measureDifferenceAt = (index: number) => differenceAt(pair.firstSequence, pair.secondSequence, index);
    return map(range(0, last + 1), measureDifferenceAt);
  }, [pair, last]);
  const result = useMemo(
    () => judgeSame(pair.firstSequence, pair.secondSequence, epsilon, limit, last),
    [pair, epsilon, limit, last]
  );

  const firstNumbers = useMemo(() => map(firstTerms, toNumber), [firstTerms]);
  const secondNumbers = useMemo(() => map(secondTerms, toNumber), [secondTerms]);
  const heightNumber = useMemo(() => map(differences, toNumber), [differences]);
  const epsilonNumber = toNumber(epsilon);
  const tailHeight = slice(heightNumber, limit + 1);
  const top = isZoomed
    ? padRange([...slice(firstNumbers, limit + 1), ...slice(secondNumbers, limit + 1)], epsilonNumber)
    : padRange([...firstNumbers, ...secondNumbers], 0.5);
  const bottom = isZoomed
    ? padRange([...tailHeight, epsilonNumber, -epsilonNumber], epsilonNumber)
    : padRange([...heightNumber, epsilonNumber, -epsilonNumber], epsilonNumber);
  const isBroken = result.status === "broken";

  const slots = {
    eps: fractionText(epsilon),
    ell: limit,
    n: result.termIndex,
    fn: showRational(term(pair.firstSequence, result.termIndex), mark),
    gn: showRational(term(pair.secondSequence, result.termIndex), mark),
    h: showRational(result.difference, mark),
    bound: result.bound ? showRational(result.bound, mark) : "",
    need: result.need ?? "",
    last,
  };
  const read =
    probe === null
      ? null
      : {
          n: probe,
          fn: showRational(firstTerms[probe], mark),
          gn: showRational(secondTerms[probe], mark),
          h: showRational(differences[probe], mark),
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
    pair,
    pairIndex,
    epsilonIndex,
    ell: limit,
    maxLimit,
    last,
    isZoomed,
    probe,
    found,
    result,
    slots,
    read,
    top: { firstNumbers, secondNumbers, range: top },
    bottom: {
      height: heightNumber,
      range: bottom,
      band: { low: -epsilonNumber, high: epsilonNumber, isOk: !isBroken && result.status !== "beyond" },
      pair: isBroken
        ? {
            firstIndex: result.termIndex,
            firstValue: heightNumber[result.termIndex],
            secondIndex: result.termIndex,
            secondValue: heightNumber[result.termIndex],
          }
        : null,
    },
    choosePair: (index: number) => {
      setPairIndex(index);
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
