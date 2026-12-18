"use client";

import React, { createElement, memo, useMemo } from "react";
import type { CssVarStyle } from "@/lib/css-vars";
import pagesCopy from "@/data/copy/pages.json";
import { labelWidth, placeLabels, type Box, type Candidate } from "./label-layout";
import { realmIcon } from "./realm-icons";
import { REALMS, SEAS, type Realm } from "./world-data";
import { mapMarkers as s } from "./MapMarkers.styles";

const m = pagesCopy.peta.map;
const at = (x: number, y: number): CssVarStyle => ({ "--x": `${x}px`, "--y": `${y}px` });
/** Half the medallion, which a name label must not cover. */
const MEDALLION_HALF = 24;

/** Where a realm's name goes in the naming order: selected, hovered, then open realms, then locked, by stage. */
const namePriorityOf = ({ id, live: isLive, part }: Realm, selectedId: string, hoveredId: string | null) => {
  if (id === selectedId) return 0;
  if (id === hoveredId) return 0.5;
  return (isLive ? 1 : 2) + part.order / 100;
};

/** Which names fit at scale k: the selected and hovered realm first, then open realms, then seas. */
const visibleNames = (k: number, selectedId: string, hoveredId: string | null) => {
  const obstacles: Box[] = REALMS.map(({ id, x, y }) => ({
    id: `m-${id}`,
    x0: x * k - MEDALLION_HALF,
    y0: y * k - MEDALLION_HALF,
    x1: x * k + MEDALLION_HALF,
    y1: y * k + MEDALLION_HALF,
  }));
  const realmBoxes: Candidate[] = REALMS.map((realm) => {
    const { id, x, y, part } = realm;
    const halfWidth = labelWidth(part.realmName, 7.1, 22) / 2;
    const priority = namePriorityOf(realm, selectedId, hoveredId);
    return { id, priority, x0: x * k - halfWidth, x1: x * k + halfWidth, y0: y * k + 29, y1: y * k + 52 };
  });
  const seaBoxes: Candidate[] = SEAS.map(({ name, x, y }) => {
    const halfWidth = labelWidth(name, 9.4, 6) / 2;
    return { id: name, priority: 3, x0: x * k - halfWidth, x1: x * k + halfWidth, y0: y * k - 10, y1: y * k + 10 };
  });
  return placeLabels([...realmBoxes, ...seaBoxes], obstacles);
};

const RING_CIRCUMFERENCE = 2 * Math.PI * 30;

function ProgressRing({ value }: { readonly value: number }) {
  const dashArray = `${RING_CIRCUMFERENCE * value} ${RING_CIRCUMFERENCE}`;
  return (
    <svg viewBox="0 0 62 62" className={s.ring()} aria-hidden="true">
      <circle cx="31" cy="31" r="30" fill="none" stroke="#f6f0e4" strokeOpacity="0.55" strokeWidth="3" />
      <circle cx="31" cy="31" r="30" fill="none" stroke="#b58124" strokeWidth="3" strokeLinecap="round" strokeDasharray={dashArray} />
    </svg>
  );
}

/** An open realm's halo and progress ring; locked realms have neither. */
function LiveDecor({ isLive, progress }: { readonly isLive: boolean; readonly progress: number }) {
  if (!isLive) return null;
  return (
    <>
      <span className={s.halo()} />
      <ProgressRing value={progress} />
    </>
  );
}

interface MarkerProps {
  readonly realm: Realm;
  readonly isSelected: boolean;
  readonly isNameShown: boolean;
  readonly progress: number;
  readonly onSelect: (id: string) => void;
  readonly onHover: (id: string | null) => void;
}

/** One realm's medallion (stage number, landmark, progress) and its name label. */
function RealmMarker({ realm, isSelected, isNameShown, progress, onSelect, onHover }: MarkerProps) {
  const { id, x, y, icon, live: isLive, part } = realm;
  const statusLabel = isLive ? m.liveStatus : m.lockedStatus;
  const markerAria = `${m.stagePrefix} ${part.order}: ${part.realmName}, ${part.title} (${statusLabel})`;
  const iconClassName = isLive ? "h-6 w-6" : "h-5 w-5";
  const landmarkIcon = createElement(realmIcon(icon), { className: iconClassName });
  const handleSelect = () => onSelect(id);
  const hover = {
    onPointerEnter: ({ pointerType }: React.PointerEvent) => pointerType === "mouse" && onHover(id),
    onPointerLeave: () => onHover(null),
  };
  return (
    <div className={s.anchor()} style={at(x, y)}>
      <button
        type="button"
        aria-pressed={isSelected}
        aria-label={markerAria}
        className={s.medallion({ live: isLive, selected: isSelected })}
        onClick={handleSelect}
        {...hover}
      >
        <LiveDecor isLive={isLive} progress={progress} />
        {landmarkIcon}
        <span className={s.stage()}>{part.order}</span>
      </button>
      <span aria-hidden="true" className={s.label({ live: isLive, shown: isNameShown })} onClick={handleSelect} {...hover}>
        {part.realmName}
      </span>
    </div>
  );
}

interface MapMarkersProps {
  readonly k: number;
  readonly selectedId: string;
  readonly hoveredId: string | null;
  readonly progress: Record<string, number>;
  readonly onSelect: (id: string) => void;
  readonly onHover: (id: string | null) => void;
}

export const MapMarkers = memo(function MapMarkers({ k, selectedId, hoveredId, progress, onSelect, onHover }: MapMarkersProps) {
  const shownNames = useMemo(() => visibleNames(k, selectedId, hoveredId), [k, selectedId, hoveredId]);
  const seaNames = SEAS.map(({ name, x, y }) => (
    <div key={name} className={s.anchor()} style={at(x, y)} aria-hidden="true">
      <span className={s.sea({ shown: shownNames.has(name) })}>{name}</span>
    </div>
  ));
  const realmMarkers = REALMS.map((realm) => (
    <RealmMarker
      key={realm.id}
      realm={realm}
      isSelected={realm.id === selectedId}
      isNameShown={shownNames.has(realm.id)}
      progress={progress[realm.id] ?? 0}
      onSelect={onSelect}
      onHover={onHover}
    />
  ));
  return (
    <div className={s.layer()}>
      {seaNames}
      {realmMarkers}
    </div>
  );
});
