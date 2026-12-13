"use client";

import React, { memo, useMemo, type CSSProperties } from "react";
import pagesCopy from "@/data/copy/pages.json";
import { labelWidth, placeLabels, type Box, type Candidate } from "./label-layout";
import { realmIcon } from "./realm-icons";
import { REALMS, SEAS, type Realm } from "./world-data";
import { mapMarkers as s } from "./MapMarkers.styles";

const m = pagesCopy.peta.map;
const at = (x: number, y: number) => ({ "--x": `${x}px`, "--y": `${y}px` }) as CSSProperties;

/** Which names fit at scale k: the selected and hovered realm first, then open realms, then seas. */
const visibleNames = (k: number, selectedId: string, hoveredId: string | null) => {
  const obstacles: Box[] = REALMS.map((r) => ({ id: `m-${r.id}`, x0: r.x * k - 24, y0: r.y * k - 24, x1: r.x * k + 24, y1: r.y * k + 24 }));
  const realmBoxes: Candidate[] = REALMS.map((r) => {
    const w = labelWidth(r.part.realmName, 7.1, 22);
    const priority = r.id === selectedId ? 0 : r.id === hoveredId ? 0.5 : (r.live ? 1 : 2) + r.part.order / 100;
    return { id: r.id, priority, x0: r.x * k - w / 2, x1: r.x * k + w / 2, y0: r.y * k + 29, y1: r.y * k + 52 };
  });
  const seaBoxes: Candidate[] = SEAS.map((sea) => {
    const w = labelWidth(sea.name, 9.4, 6);
    return { id: sea.name, priority: 3, x0: sea.x * k - w / 2, x1: sea.x * k + w / 2, y0: sea.y * k - 10, y1: sea.y * k + 10 };
  });
  return placeLabels([...realmBoxes, ...seaBoxes], obstacles);
};

function ProgressRing({ value }: { value: number }) {
  const c = 2 * Math.PI * 30;
  return (
    <svg viewBox="0 0 62 62" className={s.ring()} aria-hidden="true">
      <circle cx="31" cy="31" r="30" fill="none" stroke="#f6f0e4" strokeOpacity="0.55" strokeWidth="3" />
      <circle cx="31" cy="31" r="30" fill="none" stroke="#b58124" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
    </svg>
  );
}

export const MapMarkers = memo(function MapMarkers({
  k,
  selectedId,
  hoveredId,
  progress,
  onSelect,
  onHover,
}: {
  k: number;
  selectedId: string;
  hoveredId: string | null;
  progress: Record<string, number>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const shown = useMemo(() => visibleNames(k, selectedId, hoveredId), [k, selectedId, hoveredId]);
  const status = (r: Realm) => (r.live ? m.liveStatus : m.lockedStatus);

  return (
    <div className={s.layer()}>
      {SEAS.map((sea) => (
        <div key={sea.name} className={s.anchor()} style={at(sea.x, sea.y)} aria-hidden="true">
          <span className={s.sea({ shown: shown.has(sea.name) })}>{sea.name}</span>
        </div>
      ))}
      {REALMS.map((r) => {
        const Icon = realmIcon(r.icon);
        const selected = r.id === selectedId;
        const hover = {
          onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && onHover(r.id),
          onPointerLeave: () => onHover(null),
        };
        return (
          <div key={r.id} className={s.anchor()} style={at(r.x, r.y)}>
            <button
              type="button"
              aria-pressed={selected}
              aria-label={`${m.stagePrefix} ${r.part.order}: ${r.part.realmName}, ${r.part.title} (${status(r)})`}
              className={s.medallion({ live: r.live, selected })}
              onClick={() => onSelect(r.id)}
              {...hover}
            >
              {r.live && <span className={s.halo()} />}
              {r.live && <ProgressRing value={progress[r.id] ?? 0} />}
              <Icon className={r.live ? "h-6 w-6" : "h-5 w-5"} />
              <span className={s.stage()}>{r.part.order}</span>
            </button>
            <span
              aria-hidden="true"
              className={s.label({ live: r.live, shown: shown.has(r.id) })}
              onClick={() => onSelect(r.id)}
              {...hover}
            >
              {r.part.realmName}
            </span>
          </div>
        );
      })}
    </div>
  );
});
