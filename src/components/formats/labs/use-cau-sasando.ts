"use client";

import { useEffect, useMemo, useState } from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { CauSasandoConfig } from "@/data/schema/cauchy-lab";
import { fracText, showRat, toNum } from "./cau-rat";
import { bisect, lubNum, subscript } from "./cau-bisect";
import { fill } from "./inv-math";
import type { SasKey } from "./cau-sasando-props";
import type { SasRowView } from "./cau-sasando-motion";

/** Seconds between two automatic steps. */
const PLAY_MS = 1800;
/** Most decimal places a tag shows exactly before it switches to “≈ …”. */
const TAG_PLACES = 10;

/** State of Lab 3: which set, how many halving steps Ita has taken, whether she keeps going, and what was clicked. */
export function useCauSasando(config: CauSasandoConfig, mark: string) {
  const [setIdx, setSetIdx] = useState(0);
  const [n, setN] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const [picked, setPicked] = useState<SasKey | null>(null);
  const set = config.sets[setIdx] ?? config.sets[0];
  const rows = useMemo(() => bisect(set, config.maxSteps), [set, config.maxSteps]);
  const gap0 = toNum(rows[0].gap);

  const views: SasRowView[] = useMemo(
    () =>
      map(rows, ({ n, f, g, a }) => {
        const slots = { n, sub: subscript(n) };
        return {
          f: toNum(f),
          g: toNum(g),
          a: toNum(a),
          span: gap0 / 2 ** n,
          tags: {
            f: fill(config.tags.f, { ...slots, v: showRat(f, mark, TAG_PLACES) }),
            g: fill(config.tags.g, { ...slots, v: showRat(g, mark, TAG_PLACES) }),
            a: fill(config.tags.a, { ...slots, v: showRat(a, mark, TAG_PLACES) }),
          },
        };
      }),
    [rows, gap0, config.tags, mark]
  );

  // Ita keeps tuning while “play” is on and steps are left; the last step ends the play by itself.
  const isLive = isPlaying && n < config.maxSteps;
  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => setN((k) => Math.min(config.maxSteps, k + 1)), PLAY_MS);
    return () => window.clearInterval(id);
  }, [isLive, config.maxSteps]);

  const row = rows[n];
  const prev = n > 0 ? rows[n - 1] : null;
  const slots = {
    n,
    next: n + 1,
    f: showRat(row.f, mark),
    g: showRat(row.g, mark),
    a: showRat(row.a, mark),
    gap: fracText(row.gap),
    turns: n,
  };
  const prevSlots = prev ? { ...slots, n: prev.n, next: n, a: showRat(prev.a, mark) } : slots;
  const moveLine = match(prev)
    .with(null, () => config.idleLine)
    .with({ isUpper: true, isLower: true }, () => config.bothLine)
    .with({ isUpper: true }, () => config.upperLine)
    .otherwise(() => config.lowerLine);
  const lubText = fill(config.tags.lub, { v: set.lubTag });
  const tag = match(picked)
    .with(null, "sasando", "peg", () => null)
    .with("lub", () => lubText)
    .otherwise((key) => views[n].tags[key]);

  return {
    set, setIdx, n, rows, views, isLive, picked, slots, prevSlots, moveLine,
    lub: lubNum(set),
    lubText,
    tag,
    chooseSet: (i: number) => { setSetIdx(i); setN(0); setPlaying(false); setPicked(null); },
    step: () => setN((k) => Math.min(config.maxSteps, k + 1)),
    back: () => { setPlaying(false); setN((k) => Math.max(0, k - 1)); },
    reset: () => { setPlaying(false); setN(0); },
    togglePlay: () => setPlaying(!isLive && n < config.maxSteps),
    pick: setPicked,
  };
}
