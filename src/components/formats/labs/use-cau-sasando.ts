"use client";

import { useEffect, useMemo, useState } from "react";
import { map } from "lodash-es";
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
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<SasKey | null>(null);
  const set = config.sets[setIdx] ?? config.sets[0];
  const rows = useMemo(() => bisect(set, config.maxSteps), [set, config.maxSteps]);
  const gap0 = toNum(rows[0].gap);

  const views: SasRowView[] = useMemo(
    () =>
      map(rows, (r) => {
        const slots = { n: r.n, sub: subscript(r.n) };
        return {
          f: toNum(r.f),
          g: toNum(r.g),
          a: toNum(r.a),
          span: gap0 / 2 ** r.n,
          tags: {
            f: fill(config.tags.f, { ...slots, v: showRat(r.f, mark, TAG_PLACES) }),
            g: fill(config.tags.g, { ...slots, v: showRat(r.g, mark, TAG_PLACES) }),
            a: fill(config.tags.a, { ...slots, v: showRat(r.a, mark, TAG_PLACES) }),
          },
        };
      }),
    [rows, gap0, config.tags, mark]
  );

  // Ita keeps tuning while “play” is on and steps are left; the last step ends the play by itself.
  const live = playing && n < config.maxSteps;
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => setN((k) => Math.min(config.maxSteps, k + 1)), PLAY_MS);
    return () => window.clearInterval(id);
  }, [live, config.maxSteps]);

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
  const moveLine = !prev ? config.idleLine : prev.upper && prev.lower ? config.bothLine : prev.upper ? config.upperLine : config.lowerLine;

  return {
    set, setIdx, n, rows, views, playing: live, picked, slots, prevSlots, moveLine,
    lub: lubNum(set),
    lubText: fill(config.tags.lub, { v: set.lubTag }),
    tag: picked && picked !== "sasando" && picked !== "peg" ? (picked === "lub" ? fill(config.tags.lub, { v: set.lubTag }) : views[n].tags[picked]) : null,
    chooseSet: (i: number) => { setSetIdx(i); setN(0); setPlaying(false); setPicked(null); },
    step: () => setN((k) => Math.min(config.maxSteps, k + 1)),
    back: () => { setPlaying(false); setN((k) => Math.max(0, k - 1)); },
    reset: () => { setPlaying(false); setN(0); },
    togglePlay: () => setPlaying(!live && n < config.maxSteps),
    pick: setPicked,
  };
}
