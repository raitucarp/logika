"use client";

import React from "react";
import { motion } from "framer-motion";
import { GiPositionMarker } from "react-icons/gi";
import { OPENLOGIC_PARTS, SEA_ROUTES, type PartNode } from "@/data/catalog";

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
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full pointer-events-none">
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
              stroke={active ? "var(--accent-primary)" : "var(--ink-muted)"}
              strokeWidth={active ? "0.5" : "0.28"}
              strokeDasharray={active ? "1.2 0.8" : "0.8 1.2"}
              strokeOpacity={active ? 0.9 : 0.48}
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
            aria-label={`${part.realmName} — ${part.title} (${isLive ? "Terbuka" : "Wilayah Berkabut"})`}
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
            className="absolute -translate-x-1/2 -translate-y-1/2 group rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] focus-visible:ring-offset-2"
          >
            <div className="relative flex flex-col items-center">
              {isLive && (
                <span className="absolute -inset-2 rounded-full animate-ping opacity-35" style={{ backgroundColor: "var(--accent-primary)" }} />
              )}
              <span
                className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 shadow-md transition-all"
                style={{
                  backgroundColor: isLive ? "var(--accent-primary)" : isSelected ? "var(--accent-secondary)" : "var(--bg-surface)",
                  borderColor: isSelected ? "var(--accent-gold)" : isLive ? "#fff" : "var(--border-strong)",
                  color: isLive || isSelected ? "#fff" : "var(--ink-primary)",
                }}
              >
                {isLive ? <GiPositionMarker className="h-4 w-4" /> : <span className="text-[11px] font-bold">{part.order}</span>}
              </span>
              <span
                className="mt-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--bg-surface) 94%, transparent)",
                  color: isLive || isSelected ? "var(--ink-primary)" : "var(--ink-secondary)",
                  border: `1px solid ${isSelected ? "var(--accent-gold)" : "var(--border-hairline)"}`,
                }}
              >
                {part.title}
              </span>
            </div>
          </motion.button>
        );
      })}
    </>
  );
}
