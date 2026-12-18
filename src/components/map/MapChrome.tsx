"use client";

import React, { memo, useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import {
  PiArrowsInSimpleBold,
  PiArrowsOutSimpleBold,
  PiCompassRoseDuotone,
  PiMinusBold,
  PiPlusBold,
} from "react-icons/pi";
import pagesCopy from "@/data/copy/pages.json";
import type { CameraApi } from "./useMapCamera";
import { mapChrome as s } from "./MapChrome.styles";

const { peta } = pagesCopy;
const m = peta.map;
/** One zoom button press changes the scale by this factor. */
const ZOOM_STEP = 1.5;

type FrameRef = RefObject<HTMLElement | null>;

/** Fullscreen support never changes while the page is open, so there is nothing to subscribe to. */
const subscribeNever = () => () => {};
const readCanFullscreen = () => Boolean(document.fullscreenEnabled);
const readServerCanFullscreen = () => false;

/** Whether the browser allows fullscreen, and whether the map frame is fullscreen now. */
function useFrameFullscreen(frame: FrameRef) {
  const canFullscreen = useSyncExternalStore(subscribeNever, readCanFullscreen, readServerCanFullscreen);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, [frame]);

  const toggleFullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen();
  return { canFullscreen, isFullscreen, toggleFullscreen };
}

/** The fullscreen button, where the browser allows it: enter or leave, by the current state. */
function FullscreenButton({ frame }: { readonly frame: FrameRef }) {
  const { canFullscreen, isFullscreen, toggleFullscreen } = useFrameFullscreen(frame);
  if (!canFullscreen) return null;
  const fullscreenAria = isFullscreen ? m.exitFullscreenAria : m.fullscreenAria;
  const fullscreenIcon = isFullscreen ? (
    <PiArrowsInSimpleBold className="h-4 w-4" />
  ) : (
    <PiArrowsOutSimpleBold className="h-4 w-4" />
  );
  return (
    <button type="button" className={s.control()} onClick={toggleFullscreen} aria-label={fullscreenAria}>
      {fullscreenIcon}
    </button>
  );
}

interface MapChromeProps {
  readonly api: CameraApi;
  readonly frame: FrameRef;
}

/** Title cartouche, zoom and fullscreen controls, and the legend: everything printed over the map. */
export const MapChrome = memo(function MapChrome({ api, frame }: MapChromeProps) {
  const zoomIn = () => api.zoomBy(ZOOM_STEP);
  const zoomOut = () => api.zoomBy(1 / ZOOM_STEP);
  const resetView = () => api.reset();

  return (
    <>
      <header className={s.cartouche()}>
        <span className={s.eyebrow()}>{peta.eyebrow}</span>
        <h1 className={s.title()}>{peta.heading}</h1>
        <div className={s.rule()} />
        <p className={s.lead()}>{peta.lead}</p>
      </header>

      <div className={s.controls()} data-map-ui>
        <button type="button" className={s.control()} onClick={zoomIn} aria-label={m.zoomInAria}>
          <PiPlusBold className="h-4 w-4" />
        </button>
        <button type="button" className={s.control()} onClick={zoomOut} aria-label={m.zoomOutAria}>
          <PiMinusBold className="h-4 w-4" />
        </button>
        <button type="button" className={s.control()} onClick={resetView} aria-label={m.resetAria}>
          <PiCompassRoseDuotone className="h-5 w-5" />
        </button>
        <FullscreenButton frame={frame} />
      </div>

      <div className={s.legend()} aria-hidden="true">
        <span className={s.legendRow()}>
          <span className={s.legendLive()} /> {m.legendLive}
        </span>
        <span className={s.legendRow()}>
          <span className={s.legendLocked()} /> {m.legendLocked}
        </span>
        <span className={s.legendRow()}>
          <span className={s.legendRoute()} /> {m.legendRoute}
        </span>
      </div>
    </>
  );
});
