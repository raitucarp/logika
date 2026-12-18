"use client";

import React, { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { fromPairs } from "lodash-es";
import { useAtomValue } from "jotai";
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
import { worldMap as s } from "./WorldMap.styles";
import { realmCard } from "./MapRealmCard.styles";

const m = pagesCopy.peta.map;
const FOCUS = { x: FIRST_REALM.x, y: FIRST_REALM.y };
const TERRAIN_RASTER = "/images/site/benua-nalar.webp";
const TERRAIN_VECTOR = "/images/site/benua-nalar.svg";

const WORLD_STYLE = { width: WORLD.w, height: WORLD.h, backgroundImage: `url(${WORLD_PLACEHOLDER})` };
/** A realm card wider than this share of the map pushes the camera's aim above it. */
const WIDE_CARD_SHARE = 0.4;

export interface Flight {
  id: string;
  nonce: number;
}

type CameraApi = ReturnType<typeof useMapCamera>["api"];

/** Share of formats done in each open realm, recomputed when the learner finishes one. */
function useRealmProgress() {
  const { completedKeys } = useAtomValue(gamificationAtom);
  return useMemo(() => {
    const liveRealms = REALMS.filter(({ live: isLive }) => isLive);
    return fromPairs(liveRealms.map(({ id, part }) => [id, realmProgress(part, completedKeys)]));
  }, [completedKeys]);
}

/** Where the realm card takes much of the map's width (phones, tablets), aim the camera above it. */
function useCardInset(
  frameRef: RefObject<HTMLDivElement | null>,
  cardSlotRef: RefObject<HTMLDivElement | null>,
  api: CameraApi
) {
  useEffect(() => {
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
  }, [frameRef, cardSlotRef, api]);
}

/** The medallions and names, once the frame is measured and the camera knows its scale. */
function ReadyMarkers({ isReady, ...markerProps }: React.ComponentProps<typeof MapMarkers> & { readonly isReady: boolean }) {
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
  useEffect(() => {
    const target = ready && flight && REALMS_BY_ID[flight.id];
    if (target) api.flyTo(target.x, target.y);
  }, [api, flight, ready]);

  useCardInset(frame, cardSlot, api);

  const select = (id: string) => {
    onSelect(id);
    const realm = REALMS_BY_ID[id];
    if (realm) api.flyTo(realm.x, realm.y);
  };

  const k = zoom * zoomLimits(api.view(), WORLD).min;
  const selected = REALMS_BY_ID[selectedId] ?? FIRST_REALM;
  const wheelHintText = wheelHint ? m.wheelHint : "";

  return (
    <div ref={frame} tabIndex={0} aria-label={m.frameAria} className={s.frame()}>
      <div className={s.world({ ready, moving })} style={WORLD_STYLE}>
        {/* Decorative: every realm on it is also a button below. The raster scales smoothly
            while the map moves; the vector version sharpens it once the map is still. */}
        <img src={TERRAIN_RASTER} alt="" width={WORLD.w} height={WORLD.h} draggable={false} className={s.terrain()} />
        <img
          src={TERRAIN_VECTOR}
          alt=""
          width={WORLD.w}
          height={WORLD.h}
          draggable={false}
          loading="lazy"
          className={s.terrain({ resting: !moving })}
        />
        <MapProvinces selectedId={selectedId} hoveredId={hovered} onSelect={select} onHover={setHovered} />
      </div>
      <div className={s.vignette()} />
      <ReadyMarkers
        isReady={ready}
        k={k}
        selectedId={selectedId}
        hoveredId={hovered}
        progress={progress}
        onSelect={select}
        onHover={setHovered}
      />
      <MapChrome api={api} frame={frame} />
      <div ref={cardSlot} data-map-ui className={realmCard.slot()}>
        <MapRealmCard realm={selected} progress={progress[selected.id] ?? 0} onCodex={onCodex} />
      </div>
      <div className={s.hint({ shown: wheelHint })} role="status">
        {wheelHintText}
      </div>
    </div>
  );
}
