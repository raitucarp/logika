"use client";

import React, { memo } from "react";
import { REALMS, REALMS_BY_ID, ROUTES, WORLD } from "./world-data";
import { provinceLayer as s, worldMap } from "./WorldMap.styles";

/**
 * Realm outlines drawn over the printed terrain, in world units: fog over the closed
 * realms, a gold edge on the hovered and selected one, and the routes between realms.
 * Strokes keep their width whatever the zoom.
 */
export const MapProvinces = memo(function MapProvinces({
  selectedId,
  hoveredId,
  onSelect,
  onHover,
}: {
  selectedId: string;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  return (
    <svg viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} className={worldMap.overlay()} aria-hidden="true">
      <defs>
        <pattern id="fog" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="9" height="9" fill="#efe8d8" fillOpacity="0.62" />
          <line x1="0" y1="0" x2="0" y2="9" stroke="#7d7464" strokeOpacity="0.32" strokeWidth="1.3" />
        </pattern>
      </defs>
      {REALMS.map((realm) => (
        <path
          key={realm.id}
          d={realm.d}
          fillRule="evenodd"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          className={s.province({
            live: realm.live,
            focus: realm.id === selectedId ? "selected" : realm.id === hoveredId ? "hovered" : "none",
          })}
          onClick={() => onSelect(realm.id)}
          onPointerEnter={(e) => e.pointerType === "mouse" && onHover(realm.id)}
          onPointerLeave={() => onHover(null)}
        />
      ))}
      {ROUTES.map((route) => {
        const open = Boolean(REALMS_BY_ID[route.from]?.live || REALMS_BY_ID[route.to]?.live);
        return (
          <path
            key={`${route.from}-${route.to}`}
            d={route.d}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            className={s.route({ open, sea: route.sea })}
          />
        );
      })}
    </svg>
  );
});
