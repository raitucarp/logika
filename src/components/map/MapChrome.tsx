"use client";

import React, { memo, useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import {
  PiArrowsInSimpleBold,
  PiArrowsOutSimpleBold,
  PiCompassRoseDuotone,
  PiMinusBold,
  PiPlusBold,
} from "react-icons/pi";
import type { IconType } from "react-icons";
import { BUTTON_TYPE, ICON_SIZES, IS_HIDDEN_FROM_READERS, KEEPS_MAP_STILL } from "@/components/ui/attributes";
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

interface ControlButtonProps {
  readonly label: string;
  readonly Icon: IconType;
  readonly iconClassName?: string;
  readonly onPress: () => void;
}

const ControlButton = ({ label, Icon, iconClassName = ICON_SIZES.md, onPress }: ControlButtonProps) => (
  <button type={BUTTON_TYPE} className={s.control()} onClick={onPress} aria-label={label}>
    <Icon className={iconClassName} />
  </button>
);

/** The fullscreen button, where the browser allows it: enter or leave, by the current state. */
function FullscreenButton({ frame }: { readonly frame: FrameRef }) {
  const { canFullscreen, isFullscreen, toggleFullscreen } = useFrameFullscreen(frame);
  if (!canFullscreen) return null;
  const fullscreenAria = isFullscreen ? m.exitFullscreenAria : m.fullscreenAria;
  const FullscreenIcon = isFullscreen ? PiArrowsInSimpleBold : PiArrowsOutSimpleBold;
  return <ControlButton label={fullscreenAria} Icon={FullscreenIcon} onPress={toggleFullscreen} />;
}

interface MapChromeProps {
  readonly api: CameraApi;
  readonly frame: FrameRef;
}

const MapCartouche = () => (
  <header className={s.cartouche()}>
    <span className={s.eyebrow()}>{peta.eyebrow}</span>
    <h1 className={s.title()}>{peta.heading}</h1>
    <div className={s.rule()} />
    <p className={s.lead()}>{peta.lead}</p>
  </header>
);

/** Zoom in, zoom out, back to the first view, and fullscreen. */
function MapControls({ api, frame }: MapChromeProps) {
  const zoomIn = () => api.zoomBy(ZOOM_STEP);
  const zoomOut = () => api.zoomBy(1 / ZOOM_STEP);
  const resetView = () => api.reset();

  return (
    <div className={s.controls()} {...KEEPS_MAP_STILL}>
      <ControlButton label={m.zoomInAria} Icon={PiPlusBold} onPress={zoomIn} />
      <ControlButton label={m.zoomOutAria} Icon={PiMinusBold} onPress={zoomOut} />
      <ControlButton label={m.resetAria} Icon={PiCompassRoseDuotone} iconClassName={ICON_SIZES.lg} onPress={resetView} />
      <FullscreenButton frame={frame} />
    </div>
  );
}

interface LegendRowProps {
  readonly label: string;
  readonly markClassName: string;
}

const LegendRow = ({ label, markClassName }: LegendRowProps) => (
  <span className={s.legendRow()}>
    <span className={markClassName} /> {label}
  </span>
);

const MapLegend = () => (
  <div className={s.legend()} aria-hidden={IS_HIDDEN_FROM_READERS}>
    <LegendRow label={m.legendLive} markClassName={s.legendLive()} />
    <LegendRow label={m.legendLocked} markClassName={s.legendLocked()} />
    <LegendRow label={m.legendRoute} markClassName={s.legendRoute()} />
  </div>
);

/** Title cartouche, zoom and fullscreen controls, and the legend: everything printed over the map. */
export const MapChrome = memo(function MapChrome({ api, frame }: MapChromeProps) {
  return (
    <>
      <MapCartouche />
      <MapControls api={api} frame={frame} />
      <MapLegend />
    </>
  );
});
