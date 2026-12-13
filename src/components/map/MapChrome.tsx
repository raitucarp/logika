"use client";

import React, { memo, useEffect, useState, type RefObject } from "react";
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

/** Title cartouche, zoom and fullscreen controls, and the legend: everything printed over the map. */
export const MapChrome = memo(function MapChrome({ api, frame }: { api: CameraApi; frame: RefObject<HTMLElement | null> }) {
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setCanFullscreen(Boolean(document.fullscreenEnabled));
    const sync = () => setIsFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [frame]);

  const toggleFullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen();

  return (
    <>
      <header className={s.cartouche()}>
        <span className={s.eyebrow()}>{peta.eyebrow}</span>
        <h1 className={s.title()}>{peta.heading}</h1>
        <div className={s.rule()} />
        <p className={s.lead()}>{peta.lead}</p>
      </header>

      <div className={s.controls()} data-map-ui>
        <button type="button" className={s.control()} onClick={() => api.zoomBy(1.5)} aria-label={m.zoomInAria}>
          <PiPlusBold className="h-4 w-4" />
        </button>
        <button type="button" className={s.control()} onClick={() => api.zoomBy(1 / 1.5)} aria-label={m.zoomOutAria}>
          <PiMinusBold className="h-4 w-4" />
        </button>
        <button type="button" className={s.control()} onClick={() => api.reset()} aria-label={m.resetAria}>
          <PiCompassRoseDuotone className="h-5 w-5" />
        </button>
        {canFullscreen && (
          <button
            type="button"
            className={s.control()}
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? m.exitFullscreenAria : m.fullscreenAria}
          >
            {isFullscreen ? <PiArrowsInSimpleBold className="h-4 w-4" /> : <PiArrowsOutSimpleBold className="h-4 w-4" />}
          </button>
        )}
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
