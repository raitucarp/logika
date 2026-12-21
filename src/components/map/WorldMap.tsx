"use client";

import React, { useEffect, useRef, useState } from "react";
import { IN_TAB_ORDER, KEEPS_MAP_STILL, STATUS_ROLE } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { zoomLimits } from "./camera-math";
import { MapChrome } from "./MapChrome";
import { MapMarkers } from "./MapMarkers";
import { MapProvinces } from "./MapProvinces";
import { MapRealmCard } from "./MapRealmCard";
import { useMapCamera } from "./useMapCamera";
import { usePanZoomGestures } from "./usePanZoomGestures";
import { FIRST_REALM, REALMS_BY_ID, WORLD, WORLD_PLACEHOLDER } from "./world-data";
import { useCardInset, useRealmProgress } from "./world-map-hooks";
import { WorldTerrain } from "./WorldTerrain";
import { worldMap as worldMapStyles } from "./WorldMap.styles";
import { realmCard } from "./MapRealmCard.styles";

const map = pagesCopy.peta.map;
const FOCUS = { x: FIRST_REALM.x, y: FIRST_REALM.y };
const WORLD_STYLE = { width: WORLD.width, height: WORLD.height, backgroundImage: `url(${WORLD_PLACEHOLDER})` };

export interface Flight {
  id: string;
  nonce: number;
}

type ReadyMarkersProps = React.ComponentProps<typeof MapMarkers> & { readonly isReady: boolean };

/** The medallions and names, once the frame is measured and the camera knows its scale. */
function ReadyMarkers({ isReady, ...markerProps }: ReadyMarkersProps) {
  if (!isReady) return null;
  return <MapMarkers {...markerProps} />;
}

type WrapperProps = React.PropsWithChildren;
type RefWrapperProps = WrapperProps & { readonly elementRef: React.RefObject<HTMLDivElement | null> };

const MapFrame = ({ elementRef, children }: RefWrapperProps) => (
  <div ref={elementRef} tabIndex={IN_TAB_ORDER} aria-label={map.frameAria} className={worldMapStyles.frame()}>
    {children}
  </div>
);

type WorldLayerProps = WrapperProps & { readonly isReady: boolean; readonly isMoving: boolean };

/** Terrain and realm outlines: the layer the camera moves as one. */
const WorldLayer = ({ isReady, isMoving, children }: WorldLayerProps) => (
  <div className={worldMapStyles.world({ ready: isReady, moving: isMoving })} style={WORLD_STYLE}>
    {children}
  </div>
);

const Vignette = () => <div className={worldMapStyles.vignette()} />;

const CardSlot = ({ elementRef, children }: RefWrapperProps) => (
  <div ref={elementRef} {...KEEPS_MAP_STILL} className={realmCard.slot()}>
    {children}
  </div>
);

interface WheelHintProps {
  readonly isShown: boolean;
  readonly text: string;
}

/** "Hold Ctrl to zoom": shown when the wheel is turned over the map without it. */
const WheelHint = ({ isShown, text }: WheelHintProps) => (
  <div className={worldMapStyles.hint({ shown: isShown })} role={STATUS_ROLE}>
    {text}
  </div>
);

interface WorldMapProps {
  readonly selectedId: string;
  readonly flight: Flight | null;
  readonly onSelect: (id: string) => void;
  readonly onCodex: () => void;
}

/**
 * The Benua Nalar: printed terrain and realm outlines move together under one camera
 * (world layer), while medallions and names stay upright and readable (marker layer).
 */
export function WorldMap({ selectedId, flight, onSelect, onCodex }: WorldMapProps) {
  const frame = useRef<HTMLDivElement>(null);
  const cardSlot = useRef<HTMLDivElement>(null);
  const { api, zoom, moving } = useMapCamera(frame, WORLD, FOCUS);
  const { wheelHint } = usePanZoomGestures(frame, api);
  const [hovered, setHovered] = useState<string | null>(null);
  const progress = useRealmProgress();

  // Flights asked for from outside the map (atlas cards, a #wilayah link) wait until the frame is measured.
  const ready = zoom > 0;
  const flyToRealm = () => {
    const target = ready && flight && REALMS_BY_ID[flight.id];
    if (target) api.flyTo(target.x, target.y);
  };
  useEffect(flyToRealm, [api, flight, ready]);

  useCardInset(frame, cardSlot, api);

  const select = (id: string) => {
    onSelect(id);
    const realm = REALMS_BY_ID[id];
    if (realm) api.flyTo(realm.x, realm.y);
  };

  const scale = zoom * zoomLimits(api.view(), WORLD).min;
  const selected = REALMS_BY_ID[selectedId] ?? FIRST_REALM;
  const { [selected.id]: selectedProgress = 0 } = progress;
  const wheelHintText = wheelHint ? map.wheelHint : "";

  return (
    <MapFrame elementRef={frame}>
      <WorldLayer isReady={ready} isMoving={moving}>
        <WorldTerrain isMoving={moving} />
        <MapProvinces selectedId={selectedId} hoveredId={hovered} onSelect={select} onHover={setHovered} />
      </WorldLayer>
      <Vignette />
      <ReadyMarkers
        isReady={ready}
        scale={scale}
        selectedId={selectedId}
        hoveredId={hovered}
        progress={progress}
        onSelect={select}
        onHover={setHovered}
      />
      <MapChrome api={api} frame={frame} />
      <CardSlot elementRef={cardSlot}>
        <MapRealmCard realm={selected} progress={selectedProgress} onCodex={onCodex} />
      </CardSlot>
      <WheelHint isShown={wheelHint} text={wheelHintText} />
    </MapFrame>
  );
}
