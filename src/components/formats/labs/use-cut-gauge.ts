"use client";

import { useMemo, useState } from "react";
import { find, findIndex, map, sortBy } from "lodash-es";
import type { CutGaugeConfiguration, CutLevel } from "@/data/schema/cuts-lab";
import { fraction } from "./cut-fraction";
import { approximateReal, compareFractionToReal, fromValue, realText } from "./cut-real";
import { gaugeWindow, levelIndex, notchTexts, topUnder } from "./cut-gauge-math";
import type { GaugeSpecification } from "./cut-gauge-scene";
import { fill } from "./inverse-math-text";

interface GaugeState {
  readonly levelId: string;
  readonly zoom: number;
  readonly picked: number | null;
}

const readApproximateReal = ({ value }: CutLevel) => approximateReal(fromValue(value));

/**
 * The gauge's state: the water level, how far the post is zoomed, and the notch clicked. Changing the level goes
 * back to the whole post, so the water is seen rising or falling; zooming dives round the water line.
 */
export function useCutGauge(configuration: CutGaugeConfiguration) {
  const [state, setState] = useState<GaugeState>({ levelId: configuration.levels[0]?.id ?? "", zoom: 0, picked: null });
  const ordered = useMemo(() => sortBy(configuration.levels, readApproximateReal), [configuration.levels]);
  const levelDefinition = find(configuration.levels, { id: state.levelId }) ?? configuration.levels[0];
  const level = useMemo(() => fromValue(levelDefinition?.value ?? {}), [levelDefinition]);
  const zoom = configuration.zooms[state.zoom] ?? configuration.zooms[0];
  const isWide = state.zoom === 0;
  const win = useMemo(
    () => gaugeWindow(zoom, isWide, configuration.base, level),
    [zoom, isWide, configuration.base, level]
  );
  const texts = useMemo(() => notchTexts(win, zoom), [win, zoom]);
  const specification: GaugeSpecification = useMemo(() => {
    const writeSubmergedTag = (text: string) => fill(configuration.tagSubmerged, { q: text });
    const writeDryTag = (text: string) => fill(configuration.tagDry, { q: text });
    return {
      labels: win.labels,
      tagsSub: map(texts, writeSubmergedTag),
      tagsDry: map(texts, writeDryTag),
    };
  }, [win, texts, configuration.tagSubmerged, configuration.tagDry]);
  const topNotch = topUnder(level, win.denominator);
  const top = topNotch - win.from;
  const at = findIndex(ordered, { id: levelDefinition?.id });
  const goLevel = (id: string) => setState({ levelId: id, zoom: 0, picked: null });
  const pickedNotch = state.picked === null ? null : win.from + state.picked;

  return {
    level,
    levelText: realText(level),
    win,
    texts,
    specification,
    top,
    topNotch,
    /** The notch right at the water line, when the level is itself a notch: it stays dry. */
    isOnLine: compareFractionToReal(fraction(topNotch + 1, win.denominator), level) === 0,
    levelPosition: levelIndex(win, level),
    zoomIndex: state.zoom,
    isDeepest: state.zoom === configuration.zooms.length - 1,
    picked: state.picked,
    pickedFraction: pickedNotch === null ? null : fraction(pickedNotch, win.denominator),
    pickedText: state.picked === null ? "" : (texts[state.picked] ?? ""),
    levelId: levelDefinition?.id ?? "",
    canRise: at < ordered.length - 1,
    canFall: at > 0,
    rise: () => ordered[at + 1] && goLevel(ordered[at + 1].id),
    fall: () => ordered[at - 1] && goLevel(ordered[at - 1].id),
    pickLevel: goLevel,
    setZoom: (z: number) => {
      const updateZoomAndPicked = (previous: GaugeState) => ({
        ...previous,
        zoom: Math.max(0, Math.min(configuration.zooms.length - 1, z)),
        picked: null,
      });
      return setState(updateZoomAndPicked);
    },
    pick: (index: number) => {
      const updatePicked = (previous: GaugeState) => ({
        ...previous,
        picked: previous.picked === index ? null : index,
      });
      return setState(updatePicked);
    },
  };
}
