"use client";

import React, { createElement } from "react";
import { BUTTON_TYPE, GAMIFIED, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import type { CssVariableStyle } from "@/lib/css-variables";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import type { Realm } from "./world-data";
import { mapMarkers as mapMarkersStyles } from "./MapMarkers.styles";

const map = pagesCopy.peta.map;
const OPEN_ICON_CLASS_NAME = "h-6 w-6";
const LOCKED_ICON_CLASS_NAME = "h-5 w-5";

/** Hands a place on the map, in world units, to the styles that keep it upright at any zoom. */
export const placeAt = (x: number, y: number): CssVariableStyle => ({ "--x": `${x}px`, "--y": `${y}px` });

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const RING_VIEW_BOX = "0 0 62 62";
const RING_SHAPE = { cx: "31", cy: "31", r: RING_RADIUS, fill: "none", strokeWidth: "3" } as const;
/** A pale track all the way round, and gold over the part already done. */
const RING_TRACK = { ...RING_SHAPE, stroke: "#f6f0e4", strokeOpacity: "0.55" } as const;
const RING_DONE = { ...RING_SHAPE, stroke: "#b58124", strokeLinecap: "round" } as const;

interface ProgressRingProps {
  readonly value: number;
}

function ProgressRing({ value }: ProgressRingProps) {
  const dashArray = `${RING_CIRCUMFERENCE * value} ${RING_CIRCUMFERENCE}`;
  return (
    <svg
      viewBox={RING_VIEW_BOX}
      className={mapMarkersStyles.ring({ className: GAMIFIED })}
      aria-hidden={IS_HIDDEN_FROM_READERS}
    >
      <circle {...RING_TRACK} />
      <circle {...RING_DONE} strokeDasharray={dashArray} />
    </svg>
  );
}

interface LiveDecorProps {
  readonly isLive: boolean;
  readonly progress: number;
}

/** An open realm's halo and progress ring; locked realms have neither. */
function LiveDecor({ isLive, progress }: LiveDecorProps) {
  if (!isLive) return null;
  return (
    <>
      <span className={mapMarkersStyles.halo()} />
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

interface HoverHandlers {
  readonly onPointerEnter: (pointerEvent: React.PointerEvent) => void;
  readonly onPointerLeave: () => void;
}

type MarkerPartProps = Pick<MarkerProps, "realm"> & {
  readonly onPress: () => void;
  readonly hover: HoverHandlers;
};

type MedallionProps = MarkerPartProps & Pick<MarkerProps, "isSelected" | "progress">;

/** The round button: the realm's landmark, its stage number, and its progress once it is open. */
function Medallion({ realm, isSelected, progress, onPress, hover }: MedallionProps) {
  const { icon, live: isLive, part } = realm;
  const statusLabel = isLive ? map.liveStatus : map.lockedStatus;
  const markerAria = `${map.stagePrefix} ${part.order}: ${part.realmName}, ${part.title} (${statusLabel})`;
  const iconClassName = isLive ? OPEN_ICON_CLASS_NAME : LOCKED_ICON_CLASS_NAME;
  const landmarkIcon = createElement(realmIcon(icon), { className: iconClassName });
  return (
    <button
      type={BUTTON_TYPE}
      aria-pressed={isSelected}
      aria-label={markerAria}
      className={mapMarkersStyles.medallion({ live: isLive, selected: isSelected })}
      onClick={onPress}
      {...hover}
    >
      <LiveDecor isLive={isLive} progress={progress} />
      {landmarkIcon}
      <span className={mapMarkersStyles.stage()}>{part.order}</span>
    </button>
  );
}

type NameLabelProps = MarkerPartProps & Pick<MarkerProps, "isNameShown">;

/** The name under the medallion; the button already reads it out, so readers skip this one. */
const NameLabel = ({ realm, isNameShown, onPress, hover }: NameLabelProps) => (
  <span
    aria-hidden={IS_HIDDEN_FROM_READERS}
    className={mapMarkersStyles.label({ live: realm.live, shown: isNameShown })}
    onClick={onPress}
    {...hover}
  >
    {realm.part.realmName}
  </span>
);

interface AnchorProps {
  readonly x: number;
  readonly y: number;
  readonly children: React.ReactNode;
}

/** Pins a realm's medallion and name to its place on the world. */
const MarkerAnchor = ({ x, y, children }: AnchorProps) => (
  <div className={mapMarkersStyles.anchor()} style={placeAt(x, y)}>
    {children}
  </div>
);

/** One realm's medallion (stage number, landmark, progress) and its name label. */
export function RealmMarker({ realm, isSelected, isNameShown, progress, onSelect, onHover }: MarkerProps) {
  const { id, x, y } = realm;
  const handleSelect = () => onSelect(id);
  const hover: HoverHandlers = {
    onPointerEnter: ({ pointerType }) => pointerType === "mouse" && onHover(id),
    onPointerLeave: () => onHover(null),
  };
  return (
    <MarkerAnchor x={x} y={y}>
      <Medallion realm={realm} isSelected={isSelected} progress={progress} onPress={handleSelect} hover={hover} />
      <NameLabel realm={realm} isNameShown={isNameShown} onPress={handleSelect} hover={hover} />
    </MarkerAnchor>
  );
}
