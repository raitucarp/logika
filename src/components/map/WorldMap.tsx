"use client";

import React, { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { fromPairs } from "lodash-es";
import { useAtomValue } from "jotai";
import { IN_TAB_ORDER, KEEPS_MAP_STILL, STATUS_ROLE } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { gamificationAtom } from "@/store/atoms";
import { zoomLimits } from "./camera-math";
import { MapChrome } from "./MapChrome";
import { MapMarkers } from "./MapMarkers";
import { MapProvinces } from "./MapProvinces";
import { MapRealmCard } from "./MapRealmCard";
import { useMapCamera } from "./useMapCamera";
import { usePanZoomGestures } from "./usePanZoomGestures";
import { FIRST_REALM, REALMS, REALMS_BY_ID, WORLD, WORLD_PLACEHOLDER, realmProgress } from "./world-data";
import { WorldTerrain } from "./WorldTerrain";
import { worldMap as worldMapStyles } from "./WorldMap.styles";
import { realmCard } from "./MapRealmCard.styles";
import type { Realm } from "./world-data";

const map = pagesCopy.peta.map;
const FOCUS = { x: FIRST_REALM.x, y: FIRST_REALM.y };
const WORLD_STYLE = { width: WORLD.width, height: WORLD.height, backgroundImage: `url(${WORLD_PLACEHOLDER})` };
/** A realm card wider than this share of the map pushes the camera's aim above it. */
const WIDE_CARD_SHARE = 0.4;

export interface Flight {
  id: string;
  nonce: number;
}

type CameraApi = ReturnType<typeof useMapCamera>["api"];

const checkLive = ({ live: isLive }: Realm) => isLive;

/** Share of formats done in each open realm, recomputed when the learner finishes one. */
function useRealmProgress() {
  const { completedKeys } = useAtomValue(gamificationAtom);
  return useMemo(() => {
    const liveRealms = REALMS.filter(checkLive);
    const createRealmProgressEntry = ({ id, part }: Realm): [string, number] => [
      id,
      realmProgress(part, completedKeys),
    ];
    return fromPairs(liveRealms.map(createRealmProgressEntry));
  }, [completedKeys]);
}

/** Where the realm card takes much of the map's width (phones, tablets), aim the camera above it. */
function useCardInset(
  frameRef: RefObject<HTMLDivElement | null>,
  cardSlotRef: RefObject<HTMLDivElement | null>,
  api: CameraApi
) {
  const watchCardInset = () => {
    const { current: frame } = frameRef;
    const { current: cardSlot } = cardSlotRef;
    if (!frame || !cardSlot) return;
    const measure = () => {
      const frameBox = frame.getBoundingClientRect();
      const cardBox = cardSlot.getBoundingClientRect();
      const isWideCard = cardBox.width > frameBox.width * WIDE_CARD_SHARE;
      api.setInset(isWideCard ? frameBox.bottom - cardBox.top : 0);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(cardSlot);
    return () => observer.disconnect();
  };
  useEffect(watchCardInset, [frameRef, cardSlotRef, api]);
}

type ReadyMarkersProps = React.ComponentProps<typeof MapMarkers> & { readonly isReady: boolean };

/** The medallions and names, once the frame is measured and the camera knows its scale. */
function ReadyMarkers({ isReady, ...markerProps }: ReadyMarkersProps) {
  if (!isReady) return null;
  return <MapMarkers {...markerProps} />;
}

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
    <div ref={frame} tabIndex={IN_TAB_ORDER} aria-label={map.frameAria} className={worldMapStyles.frame()}>
      <div className={worldMapStyles.world({ ready, moving })} style={WORLD_STYLE}>
        <WorldTerrain isMoving={moving} />
        <MapProvinces selectedId={selectedId} hoveredId={hovered} onSelect={select} onHover={setHovered} />
      </div>
      <div className={worldMapStyles.vignette()} />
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
      <div ref={cardSlot} {...KEEPS_MAP_STILL} className={realmCard.slot()}>
        <MapRealmCard realm={selected} progress={selectedProgress} onCodex={onCodex} />
      </div>
      <div className={worldMapStyles.hint({ shown: wheelHint })} role={STATUS_ROLE}>
        {wheelHintText}
      </div>
    </div>
  );
}
