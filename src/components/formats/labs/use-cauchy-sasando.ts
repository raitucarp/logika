"use client";

import { useEffect, useMemo, useState } from "react";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CauchySasandoConfiguration } from "@/data/schema/cauchy-lab";
import { fractionText, showRational, toNumber } from "./cauchy-rational";
import { bisect, leastUpperBoundNumber, subscript } from "./cauchy-bisect";
import { fill } from "./inverse-math-text";
import type { SasKey } from "./cauchy-sasando-props";
import type { SasRowView } from "./cauchy-sasando-motion";
import type { CauchyBisectRow } from "./cauchy-bisect";

type OtherwiseTagInput = "upper" | "lower" | "midpoint";

/** Seconds between two automatic steps. */
const PLAY_MILLISECONDS = 1800;
/** Most decimal places a tag shows exactly before it switches to “≈ …”. */
const TAG_PLACES = 10;

const removeHalvingStep = (current: number) => Math.max(0, current - 1);

/** State of Lab 3: which set, how many halving steps Ita has taken, whether she keeps going, and what was clicked. */
export function useCauchySasando(configuration: CauchySasandoConfiguration, mark: string) {
  const [setIndex, setSetIndex] = useState(0);
  const [halvingCount, setHalvingCount] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const [picked, setPicked] = useState<SasKey | null>(null);
  const set = configuration.sets[setIndex] ?? configuration.sets[0];
  const rows = useMemo(() => bisect(set, configuration.maxSteps), [set, configuration.maxSteps]);
  const gap0 = toNumber(rows[0].gap);

  const views: SasRowView[] = useMemo(() => {
    const describeHalvingRow = ({ step, upper, lower, midpoint }: CauchyBisectRow) => {
      const slots = { n: step, sub: subscript(step) };
      return {
        upper: toNumber(upper),
        lower: toNumber(lower),
        midpoint: toNumber(midpoint),
        span: gap0 / 2 ** step,
        tags: {
          upper: fill(configuration.tags.upper, { ...slots, v: showRational(upper, mark, TAG_PLACES) }),
          lower: fill(configuration.tags.lower, { ...slots, v: showRational(lower, mark, TAG_PLACES) }),
          midpoint: fill(configuration.tags.midpoint, { ...slots, v: showRational(midpoint, mark, TAG_PLACES) }),
        },
      };
    };
    return map(rows, describeHalvingRow);
  }, [rows, gap0, configuration.tags, mark]);

  // Ita keeps tuning while “play” is on and steps are left; the last step ends the play by itself.
  const isLive = isPlaying && halvingCount < configuration.maxSteps;
  const playHalving = () => {
    if (!isLive) return;
    const updateInterval = () => {
      const addHalvingStep = (current: number) => Math.min(configuration.maxSteps, current + 1);
      return setHalvingCount(addHalvingStep);
    };
    const id = window.setInterval(updateInterval, PLAY_MILLISECONDS);
    return () => window.clearInterval(id);
  };
  useEffect(playHalving, [isLive, configuration.maxSteps]);

  const row = rows[halvingCount];
  const previous = halvingCount > 0 ? rows[halvingCount - 1] : null;
  const slots = {
    n: halvingCount,
    next: halvingCount + 1,
    f: showRational(row.upper, mark),
    g: showRational(row.lower, mark),
    a: showRational(row.midpoint, mark),
    gap: fractionText(row.gap),
    turns: halvingCount,
  };
  const previousSlots = previous
    ? { ...slots, n: previous.step, next: halvingCount, a: showRational(previous.midpoint, mark) }
    : slots;
  const moveLine = match(previous)
    .with(null, constant(configuration.idleLine))
    .with({ isUpper: true, isLower: true }, constant(configuration.bothLine))
    .with({ isUpper: true }, constant(configuration.upperLine))
    .otherwise(constant(configuration.lowerLine));
  const leastUpperBoundText = fill(configuration.tags.leastUpperBound, { v: set.leastUpperBoundTag });
  const otherwiseTag = (key: OtherwiseTagInput) => views[halvingCount].tags[key];
  const tag = match(picked)
    .with(null, "sasando", "peg", constant(null))
    .with("leastUpperBound", constant(leastUpperBoundText))
    .otherwise(otherwiseTag);

  return {
    set,
    setIndex,
    halvingCount,
    rows,
    views,
    isLive,
    picked,
    slots,
    previousSlots,
    moveLine,
    leastUpperBound: leastUpperBoundNumber(set),
    leastUpperBoundText,
    tag,
    chooseSet: (index: number) => {
      setSetIndex(index);
      setHalvingCount(0);
      setPlaying(false);
      setPicked(null);
    },
    step: () => {
      const addHalvingStep = (current: number) => Math.min(configuration.maxSteps, current + 1);
      return setHalvingCount(addHalvingStep);
    },
    back: () => {
      setPlaying(false);
      setHalvingCount(removeHalvingStep);
    },
    reset: () => {
      setPlaying(false);
      setHalvingCount(0);
    },
    togglePlay: () => setPlaying(!isLive && halvingCount < configuration.maxSteps),
    pick: setPicked,
  };
}
