"use client";

import React from "react";
import { motion } from "framer-motion";
import { GiPositionMarker } from "react-icons/gi";
import { OPENLOGIC_PARTS, SEA_ROUTES, type PartNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { mapMarkers as s } from "./MapMarkersLayer.styles";

export function MapMarkersLayer({
  selectedPart,
  onSelect,
}: {
  selectedPart: PartNode;
  onSelect: (part: PartNode) => void;
}) {
  const partMap = new Map(OPENLOGIC_PARTS.map((p) => [p.id, p]));

  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={s.routes()}>
        {SEA_ROUTES.map(([fromId, toId]) => {
          const a = partMap.get(fromId);
          const b = partMap.get(toId);
          if (!a || !b) return null;
          const active = a.status === "live" || b.status === "live";
          return (
            <line
              key={`${fromId}-${toId}`}
              x1={a.mapCoords.x}
              y1={a.mapCoords.y}
              x2={b.mapCoords.x}
              y2={b.mapCoords.y}
              className={s.route({ active })}
              strokeWidth={active ? "0.5" : "0.28"}
              strokeDasharray={active ? "1.2 0.8" : "0.8 1.2"}
            />
          );
        })}
      </svg>

      {OPENLOGIC_PARTS.map((part) => {
        const isLive = part.status === "live";
        const isSelected = selectedPart.id === part.id;
        return (
          <motion.button
            key={part.id}
            type="button"
            tabIndex={0}
            aria-label={`${part.realmName} — ${part.title} (${isLive ? pagesCopy.peta.map.markerLiveStatus : pagesCopy.peta.map.markerLockedStatus})`}
            aria-pressed={isSelected}
            whileHover={{ scale: 1.14 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(part)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(part);
              }
            }}
            style={{ left: `${part.mapCoords.x}%`, top: `${part.mapCoords.y}%` }}
            className={s.marker()}
          >
            <div className={s.stack()}>
              {isLive && <span className={s.ping()} />}
              <span className={s.pin({ live: isLive, selected: isSelected })}>
                {isLive ? <GiPositionMarker className="h-4 w-4" /> : <span className={s.order()}>{part.order}</span>}
              </span>
              <span className={s.label({ live: isLive, selected: isSelected })}>{part.title}</span>
            </div>
          </motion.button>
        );
      })}
    </>
  );
}
