"use client";

import { useEffect, useRef } from "react";
import { zoomLimits } from "@/components/map/camera-math";
import { useMapCamera } from "@/components/map/useMapCamera";
import { usePanZoomGestures } from "@/components/map/usePanZoomGestures";
import { CENTRE, INNER_R, TREE_WORLD, nodeCentre } from "./geometry";

/** The camera opens just above the gate, with the first rings of chapters around it. */
const FOCUS = { x: CENTRE.x, y: CENTRE.y - INNER_R * 1.1 };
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
export function useTreeCamera(selectedId: string | null) {
  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const { api, zoom, moving } = useMapCamera(frame, TREE_WORLD, FOCUS);
  const { wheelHint } = usePanZoomGestures(frame, api);
  const ready = zoom > 0;
  const limits = zoomLimits(api.view(), TREE_WORLD);
  const depth = ready ? (zoom * limits.min) / limits.max : 0;
  const opened = useRef(false);

  useEffect(() => {
    if (!ready || opened.current) return;
    opened.current = true;
    api.flyTo(FOCUS.x, FOCUS.y, zoomLimits(api.view(), TREE_WORLD).max * OPENING_ZOOM);
  }, [api, ready]);

  useEffect(() => {
    const sheet = selectedId && window.matchMedia(SHEET_QUERY).matches ? (panel.current?.offsetHeight ?? 0) + 8 : 0;
    api.setInset(sheet);
    if (!selectedId) return;
    const c = nodeCentre(selectedId);
    api.flyTo(c.x, c.y, Math.max(api.cam().k, zoomLimits(api.view(), TREE_WORLD).max * CHOSEN_ZOOM));
  }, [api, selectedId]);

  return { frame, panel, api, moving, ready, depth, wheelHint };
}
