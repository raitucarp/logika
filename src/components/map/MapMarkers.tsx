"use client";

import React, { memo, useMemo } from "react";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { labelWidth, placeLabels, type Box, type Candidate } from "./label-layout";
import { RealmMarker, placeAt } from "./RealmMarker";
import { REALMS, SEAS, type Realm } from "./world-data";
import { mapMarkers as s } from "./MapMarkers.styles";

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
    <div key={name} className={s.anchor()} style={placeAt(x, y)} aria-hidden={IS_HIDDEN_FROM_READERS}>
      <span className={s.sea({ shown: shownNames.has(name) })}>{name}</span>
    </div>
  ));
  const realmMarkers = REALMS.map((realm) => {
    const { [realm.id]: realmProgress = 0 } = progress;
    return (
      <RealmMarker
        key={realm.id}
        realm={realm}
        isSelected={realm.id === selectedId}
        isNameShown={shownNames.has(realm.id)}
        progress={realmProgress}
        onSelect={onSelect}
        onHover={onHover}
      />
    );
  });
  return (
    <div className={s.layer()}>
      {seaNames}
      {realmMarkers}
    </div>
  );
});
