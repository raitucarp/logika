"use client";

import React, { memo, useMemo } from "react";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { labelWidth, placeLabels, type Box, type Candidate } from "./label-layout";
import { RealmMarker, placeAt } from "./RealmMarker";
import { REALMS, SEAS, type Realm } from "./world-data";
import { mapMarkers as mapMarkersStyles } from "./MapMarkers.styles";
import { map } from "lodash-es";

interface CreateSeaBoxInput {
  name: string;
  x: number;
  y: number;
}

/** Half the medallion, which a name label must not cover. */
const MEDALLION_HALF = 24;

/** Where a realm's name goes in the naming order: selected, hovered, then open realms, then locked, by stage. */
const namePriorityOf = ({ id, live: isLive, part }: Realm, selectedId: string, hoveredId: string | null) => {
  if (id === selectedId) return 0;
  if (id === hoveredId) return 0.5;
  return (isLive ? 1 : 2) + part.order / 100;
};

/** Which names fit at scale k: the selected and hovered realm first, then open realms, then seas. */
const visibleNames = (scale: number, selectedId: string, hoveredId: string | null) => {
  const createObstacle = ({ id, x, y }: Realm) => ({
    id: `m-${id}`,
    x0: x * scale - MEDALLION_HALF,
    y0: y * scale - MEDALLION_HALF,
    x1: x * scale + MEDALLION_HALF,
    y1: y * scale + MEDALLION_HALF,
  });
  const obstacles: Box[] = map(REALMS, createObstacle);
  const createRealmBox = (realm: Realm) => {
    const { id, x, y, part } = realm;
    const halfWidth = labelWidth(part.realmName, 7.1, 22) / 2;
    const priority = namePriorityOf(realm, selectedId, hoveredId);
    return {
      id,
      priority,
      x0: x * scale - halfWidth,
      x1: x * scale + halfWidth,
      y0: y * scale + 29,
      y1: y * scale + 52,
    };
  };
  const realmBoxes: Candidate[] = map(REALMS, createRealmBox);
  const createSeaBox = ({ name, x, y }: CreateSeaBoxInput) => {
    const halfWidth = labelWidth(name, 9.4, 6) / 2;
    return {
      id: name,
      priority: 3,
      x0: x * scale - halfWidth,
      x1: x * scale + halfWidth,
      y0: y * scale - 10,
      y1: y * scale + 10,
    };
  };
  const seaBoxes: Candidate[] = map(SEAS, createSeaBox);
  return placeLabels([...realmBoxes, ...seaBoxes], obstacles);
};

interface MapMarkersProps {
  readonly scale: number;
  readonly selectedId: string;
  readonly hoveredId: string | null;
  readonly progress: Record<string, number>;
  readonly onSelect: (id: string) => void;
  readonly onHover: (id: string | null) => void;
}

const MapMarkersForMapMarkers = function ({
  scale,
  selectedId,
  hoveredId,
  progress,
  onSelect,
  onHover,
}: MapMarkersProps) {
  const shownNames = useMemo(() => visibleNames(scale, selectedId, hoveredId), [scale, selectedId, hoveredId]);
  const renderSeaName = ({ name, x, y }: CreateSeaBoxInput) => (
    <div key={name} className={mapMarkersStyles.anchor()} style={placeAt(x, y)} aria-hidden={IS_HIDDEN_FROM_READERS}>
      <span className={mapMarkersStyles.sea({ shown: shownNames.has(name) })}>{name}</span>
    </div>
  );
  const seaNames = map(SEAS, renderSeaName);
  const renderRealmMarker = (realm: Realm) => {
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
  };
  const realmMarkers = map(REALMS, renderRealmMarker);
  return (
    <div className={mapMarkersStyles.layer()}>
      {seaNames}
      {realmMarkers}
    </div>
  );
};

export const MapMarkers = memo(MapMarkersForMapMarkers);
