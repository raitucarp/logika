"use client";

import { useMemo, useState } from "react";
import { find, findIndex, map, sortBy } from "lodash-es";
import type { CutGaugeConfig } from "@/data/schema/cuts-lab";
import { frac } from "./cut-frac";
import { approxReal, cmpQ, fromValue, realText } from "./cut-real";
import { gaugeWindow, levelIndex, notchTexts, topUnder } from "./cut-gauge-math";
import type { GaugeSpec } from "./cut-gauge-scene";
import { fill } from "./inv-math";

interface GaugeState {
  readonly levelId: string;
  readonly zoom: number;
  readonly picked: number | null;
}

/**
 * The gauge's state: the water level, how far the post is zoomed, and the notch clicked. Changing the level goes
 * back to the whole post, so the water is seen rising or falling; zooming dives round the water line.
 */
export function useCutGauge(config: CutGaugeConfig) {
  const [state, setState] = useState<GaugeState>({ levelId: config.levels[0]?.id ?? "", zoom: 0, picked: null });
  const ordered = useMemo(() => sortBy(config.levels, ({ value }) => approxReal(fromValue(value))), [config.levels]);
  const levelDef = find(config.levels, { id: state.levelId }) ?? config.levels[0];
  const level = useMemo(() => fromValue(levelDef?.value ?? {}), [levelDef]);
  const zoom = config.zooms[state.zoom] ?? config.zooms[0];
  const isWide = state.zoom === 0;
  const win = useMemo(() => gaugeWindow(zoom, isWide, config.base, level), [zoom, isWide, config.base, level]);
  const texts = useMemo(() => notchTexts(win, zoom), [win, zoom]);
  const spec: GaugeSpec = useMemo(
    () => ({
      labels: win.labels,
      tagsSub: map(texts, (q) => fill(config.tagSubmerged, { q })),
      tagsDry: map(texts, (q) => fill(config.tagDry, { q })),
    }),
    [win, texts, config.tagSubmerged, config.tagDry]
  );
  const topK = topUnder(level, win.d);
  const top = topK - win.from;
  const at = findIndex(ordered, { id: levelDef?.id });
  const goLevel = (id: string) => setState({ levelId: id, zoom: 0, picked: null });
  const pickedK = state.picked === null ? null : win.from + state.picked;

  return {
    level,
    levelText: realText(level),
    win,
    texts,
    spec,
    top,
    topK,
    /** The notch right at the water line, when the level is itself a notch: it stays dry. */
    isOnLine: cmpQ(frac(topK + 1, win.d), level) === 0,
    levelPos: levelIndex(win, level),
    zoomIndex: state.zoom,
    isDeepest: state.zoom === config.zooms.length - 1,
    picked: state.picked,
    pickedFrac: pickedK === null ? null : frac(pickedK, win.d),
    pickedText: state.picked === null ? "" : (texts[state.picked] ?? ""),
    levelId: levelDef?.id ?? "",
    canRise: at < ordered.length - 1,
    canFall: at > 0,
    rise: () => ordered[at + 1] && goLevel(ordered[at + 1].id),
    fall: () => ordered[at - 1] && goLevel(ordered[at - 1].id),
    pickLevel: goLevel,
    setZoom: (z: number) => setState((s) => ({ ...s, zoom: Math.max(0, Math.min(config.zooms.length - 1, z)), picked: null })),
    pick: (i: number) => setState((s) => ({ ...s, picked: s.picked === i ? null : i })),
  };
}
