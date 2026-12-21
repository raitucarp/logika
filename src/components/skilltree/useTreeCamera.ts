"use client";

import { useEffect, useRef } from "react";
import { zoomLimits } from "@/components/map/camera-math";
import { useMapCamera } from "@/components/map/useMapCamera";
import { usePanZoomGestures } from "@/components/map/usePanZoomGestures";
import { CENTRE, TREE_WORLD, nodeCentre } from "./geometry";
import { INNER_RADIUS } from "./emblem-seats";

/** The camera opens just above the gate, with the first rings of chapters around it. */
const FOCUS = { x: CENTRE.x, y: CENTRE.y - INNER_RADIUS * 1.1 };
/** How close the camera opens, as a share of its deepest zoom. */
const OPENING_ZOOM = 0.45;
/** A chosen chapter is shown at least this close (same measure), so its name and neighbours can be read. */
const CHOSEN_ZOOM = 0.55;
/** Phones show a chapter's details as a sheet over the bottom of the sky. */
const SHEET_QUERY = "(max-width: 767px)";

/**
 * The world map's camera, set up for the tree: it opens near the gate, reports how deep it is zoomed
 * (0 at the widest view, 1 at the deepest), and brings the chosen chapter into the part of the sky left uncovered.
 */
/** Space kept between the sheet's top edge and the chosen chapter. */
const SHEET_GAP = 8;

export function useTreeCamera(selectedId: string | null) {
  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { api, zoom, moving } = useMapCamera(frame, TREE_WORLD, FOCUS, stage);
  const { wheelHint } = usePanZoomGestures(frame, api);
  const ready = zoom > 0;
  const { min: minZoom, max: maxZoom } = zoomLimits(api.view(), TREE_WORLD);
  const depth = ready ? (zoom * minZoom) / maxZoom : 0;
  const hasOpened = useRef(false);
  const openOnFocus = () => {
    if (!ready || hasOpened.current) return;
    hasOpened.current = true;
    const { max: deepestZoom } = zoomLimits(api.view(), TREE_WORLD);
    api.flyTo(FOCUS.x, FOCUS.y, deepestZoom * OPENING_ZOOM);
  };

  useEffect(openOnFocus, [api, ready]);
  const flyToChosenChapter = () => {
    const isSheetShown = Boolean(selectedId) && window.matchMedia(SHEET_QUERY).matches;
    const sheetInset = isSheetShown ? (panel.current?.offsetHeight ?? 0) + SHEET_GAP : 0;
    api.setInset(sheetInset);
    if (!selectedId) return;
    const { x, y } = nodeCentre(selectedId);
    const { max: deepestZoom } = zoomLimits(api.view(), TREE_WORLD);
    const chosenZoom = Math.max(api.camera().scale, deepestZoom * CHOSEN_ZOOM);
    api.flyTo(x, y, chosenZoom);
  };

  useEffect(flyToChosenChapter, [api, selectedId]);

  return { frame, panel, stage, api, moving, ready, depth, wheelHint };
}
