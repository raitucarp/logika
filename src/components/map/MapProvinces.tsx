"use client";

import React, { memo } from "react";
import { REALMS, REALMS_BY_ID, ROUTES, WORLD } from "./world-data";
import { provinceLayer as s, worldMap } from "./WorldMap.styles";

/**
 * Realm outlines drawn over the printed terrain, in world units: fog over the closed
 * realms, a gold edge on the hovered and selected one, and the routes between realms.
 * Strokes keep their width whatever the zoom.
 */
interface ProvincesProps {
  readonly selectedId: string;
  readonly hoveredId: string | null;
  readonly onSelect: (id: string) => void;
  readonly onHover: (id: string | null) => void;
}

type Focus = "selected" | "hovered" | "none";
const focusOf = (id: string, selectedId: string, hoveredId: string | null): Focus => {
  if (id === selectedId) return "selected";
  if (id === hoveredId) return "hovered";
  return "none";
};

const VIEW_BOX = `0 0 ${WORLD.w} ${WORLD.h}`;

/** A route is drawn open when either end is an open realm. */
const routePaths = ROUTES.map(({ from, to, d, sea }) => {
  const isOpen = Boolean(REALMS_BY_ID[from]?.live || REALMS_BY_ID[to]?.live);
  return (
    <path
      key={`${from}-${to}`}
      d={d}
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      className={s.route({ open: isOpen, sea })}
    />
  );
});

export const MapProvinces = memo(function MapProvinces({ selectedId, hoveredId, onSelect, onHover }: ProvincesProps) {
  const clearHover = () => onHover(null);
  const provincePaths = REALMS.map(({ id, d, live: isLive }) => {
    const handleSelect = () => onSelect(id);
    const handlePointerEnter = ({ pointerType }: React.PointerEvent) => pointerType === "mouse" && onHover(id);
    return (
      <path
        key={id}
        d={d}
        fillRule="evenodd"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        className={s.province({ live: isLive, focus: focusOf(id, selectedId, hoveredId) })}
        onClick={handleSelect}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={clearHover}
      />
    );
  });
  return (
    <svg viewBox={VIEW_BOX} className={worldMap.overlay()} aria-hidden="true">
      <defs>
        <pattern id="fog" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="9" height="9" fill="#efe8d8" fillOpacity="0.62" />
          <line x1="0" y1="0" x2="0" y2="9" stroke="#7d7464" strokeOpacity="0.32" strokeWidth="1.3" />
        </pattern>
      </defs>
      {provincePaths}
      {routePaths}
    </svg>
  );
});
