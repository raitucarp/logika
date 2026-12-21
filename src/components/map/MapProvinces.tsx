"use client";

import React, { memo } from "react";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { REALMS, REALMS_BY_ID, ROUTES, WORLD } from "./world-data";
import { provinceLayer as provinceLayerStyles, worldMap } from "./WorldMap.styles";
import type { Realm, Route } from "./world-data";
import { map } from "lodash-es";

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

const VIEW_BOX = `0 0 ${WORLD.width} ${WORLD.height}`;
/** Strokes keep their width whatever the zoom. */
const STEADY_STROKE = "non-scaling-stroke";
const ROUTE_STROKE = { vectorEffect: STEADY_STROKE, strokeLinecap: "round" } as const;
const PROVINCE_SHAPE = { fillRule: "evenodd", vectorEffect: STEADY_STROKE, strokeLinejoin: "round" } as const;

/** One tile of the fog over closed realms: pale paper with a single slanted pen stroke. */
const FOG_TILE = {
  id: "fog",
  width: "9",
  height: "9",
  patternUnits: "userSpaceOnUse",
  patternTransform: "rotate(38)",
} as const;
const FOG_PAPER = { width: "9", height: "9", fill: "#efe8d8", fillOpacity: "0.62" } as const;
const FOG_HATCH = {
  x1: "0",
  y1: "0",
  x2: "0",
  y2: "9",
  stroke: "#7d7464",
  strokeOpacity: "0.32",
  strokeWidth: "1.3",
} as const;

const FogPattern = () => (
  <pattern {...FOG_TILE}>
    <rect {...FOG_PAPER} />
    <line {...FOG_HATCH} />
  </pattern>
);

const renderRoutePath = ({ from, to, pathData, sea }: Route) => {
  const isOpen = Boolean(REALMS_BY_ID[from]?.live || REALMS_BY_ID[to]?.live);
  const routeKey = `${from}-${to}`;
  return (
    <path key={routeKey} d={pathData} {...ROUTE_STROKE} className={provinceLayerStyles.route({ open: isOpen, sea })} />
  );
};

/** A route is drawn open when either end is an open realm. */
const routePaths = map(ROUTES, renderRoutePath);

const MapProvincesForMapProvinces = function ({ selectedId, hoveredId, onSelect, onHover }: ProvincesProps) {
  const clearHover = () => onHover(null);
  const renderProvincePath = ({ id, pathData, live: isLive }: Realm) => {
    const handleSelect = () => onSelect(id);
    const handlePointerEnter = ({ pointerType }: React.PointerEvent) => pointerType === "mouse" && onHover(id);
    return (
      <path
        key={id}
        d={pathData}
        {...PROVINCE_SHAPE}
        className={provinceLayerStyles.province({ live: isLive, focus: focusOf(id, selectedId, hoveredId) })}
        onClick={handleSelect}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={clearHover}
      />
    );
  };
  const provincePaths = map(REALMS, renderProvincePath);
  return (
    <svg viewBox={VIEW_BOX} className={worldMap.overlay()} aria-hidden={IS_HIDDEN_FROM_READERS}>
      <defs>
        <FogPattern />
      </defs>
      {provincePaths}
      {routePaths}
    </svg>
  );
};

/**
 * Realm outlines drawn over the printed terrain, in world units: fog over the closed
 * realms, a gold edge on the hovered and selected one, and the routes between realms.
 */
export const MapProvinces = memo(MapProvincesForMapProvinces);
