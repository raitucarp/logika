"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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

export interface Flight {
  id: string;
  nonce: number;
}

/**
 * The Benua Nalar: printed terrain and realm outlines move together under one camera
 * (world layer), while medallions and names stay upright and readable (marker layer).
 */
export function WorldMap({
  selectedId,
  flight,
  onSelect,
  onCodex,
}: {
  selectedId: string;
  flight: Flight | null;
  onSelect: (id: string) => void;
  onCodex: () => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const cardSlot = useRef<HTMLDivElement>(null);
  const { api, zoom, moving } = useMapCamera(frame, WORLD, FOCUS);
  const { wheelHint } = usePanZoomGestures(frame, api);
  const [hovered, setHovered] = useState<string | null>(null);
  const { completedKeys } = useAtomValue(gamificationAtom);

  const progress = useMemo(
    () => Object.fromEntries(REALMS.filter((r) => r.live).map((r) => [r.id, realmProgress(r.part, completedKeys)])),
    [completedKeys]
  );

  // Flights asked for from outside the map (atlas cards, a #wilayah link) wait until the frame is measured.
  const ready = zoom > 0;
  useEffect(() => {
    const target = ready && flight && REALMS_BY_ID[flight.id];
    if (target) api.flyTo(target.x, target.y);
  }, [api, flight, ready]);

  // Where the realm card takes much of the map's width (phones, tablets), aim the camera above it.
  useEffect(() => {
    const [el, card] = [frame.current, cardSlot.current];
    if (!el || !card) return;
    const measure = () => {
      const [f, c] = [el.getBoundingClientRect(), card.getBoundingClientRect()];
      api.setInset(c.width > f.width * 0.4 ? f.bottom - c.top : 0);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(card);
    return () => observer.disconnect();
  }, [api]);

  const select = (id: string) => {
    onSelect(id);
    const realm = REALMS_BY_ID[id];
    if (realm) api.flyTo(realm.x, realm.y);
  };

  const k = zoom * zoomLimits(api.view(), WORLD).min;
  const selected = REALMS_BY_ID[selectedId] ?? FIRST_REALM;

  return (
    <div ref={frame} tabIndex={0} aria-label={m.frameAria} className={s.frame()}>
      <div className={s.world({ ready, moving })} style={{ width: WORLD.w, height: WORLD.h, backgroundImage: `url(${WORLD_PLACEHOLDER})` }}>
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
      {ready && (
        <MapMarkers
          k={k}
          selectedId={selectedId}
          hoveredId={hovered}
          progress={progress}
          onSelect={select}
          onHover={setHovered}
        />
      )}
      <MapChrome api={api} frame={frame} />
      <div ref={cardSlot} data-map-ui className={realmCard.slot()}>
        <MapRealmCard realm={selected} progress={progress[selected.id] ?? 0} onCodex={onCodex} />
      </div>
      <div className={s.hint({ shown: wheelHint })} role="status">
        {wheelHint ? m.wheelHint : ""}
      </div>
    </div>
  );
}
