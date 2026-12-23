import React from "react";
import { Box, Cylinder } from "@react-three/drei";
import { map } from "lodash-es";
import { DaluangPaint } from "@/components/daluang/DaluangSurface";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { BOAT_PLACE } from "./HarbourBoat";
import { PIER_HEIGHTS, WAREHOUSE_FRONT, type HarbourLayout, type Warehouse } from "./harbour-layout";

interface HarbourLanternsProps {
  readonly layout: HarbourLayout;
}

interface LanternProps {
  readonly place: Place;
  /** A lantern hung on a pole stands on one; one hung under an eave or on a mast does not. */
  readonly hasPole: boolean;
}

const GLASS_LOOK = { color: "#ffd98a", emissive: "#ffb347", emissiveIntensity: 0.9, roughness: 0.5, metalness: 0 };
const FRAME_LOOK = { color: "#3a2a1c", roughness: 0.7, metalness: 0.2 };
const GLASS_SIZE: [number, number, number] = [0.09, 0.13, 0.09];
const CAP_SIZE: [number, number, number] = [0.13, 0.03, 0.13];
const POLE_ARGUMENTS: [number, number, number, number] = [0.018, 0.022, 0.9, 6];
const CAP_PLACE: Place = [0, 0.08, 0];
const POLE_PLACE: Place = [0, -0.47, 0];
const LIGHT_PLACE: Place = [0, 0.02, 0.06];
/** The lantern's own glow; the night turns it up from nothing, so by day the lights stay out. */
const LANTERN_LIGHT = { lantern: 2.6 } as const;
const LIGHT_COLOR = "#ffb25c";
const LIGHT_REACH = 3.2;
const LIGHT_DECAY = 2;
const DARK = 0;
const ON_POLE = true;
const HUNG = false;
const DOOR_LANTERN = { lift: 1.02, out: 0.12, aside: 0.42 } as const;

const Lantern = ({ place, hasPole }: LanternProps) => {
  const pole = hasPole ? (
    <Cylinder args={POLE_ARGUMENTS} position={POLE_PLACE}>
      <DaluangPaint look={FRAME_LOOK} />
    </Cylinder>
  ) : null;
  return (
    <group position={place}>
      <Box args={GLASS_SIZE}>
        <DaluangPaint look={GLASS_LOOK} />
      </Box>
      <Box args={CAP_SIZE} position={CAP_PLACE}>
        <DaluangPaint look={FRAME_LOOK} />
      </Box>
      {pole}
      <pointLight
        position={LIGHT_PLACE}
        color={LIGHT_COLOR}
        intensity={DARK}
        distance={LIGHT_REACH}
        decay={LIGHT_DECAY}
        userData={LANTERN_LIGHT}
      />
    </group>
  );
};

const doorLanternOf = ({ x, width }: Warehouse): Place => [
  x - Math.min(DOOR_LANTERN.aside, width / 3),
  DOOR_LANTERN.lift,
  WAREHOUSE_FRONT + DOOR_LANTERN.out,
];

const POLE_LANTERN_HEIGHT = PIER_HEIGHTS.top + 0.95;
const poleLanternsOf = ({ pier }: HarbourLayout): readonly Place[] => [
  [pier.left + 0.25, POLE_LANTERN_HEIGHT, PIER_HEIGHTS.front - 0.12],
  [pier.right - 0.25, POLE_LANTERN_HEIGHT, PIER_HEIGHTS.front - 0.12],
];
const boatLanternOf = ({ shift }: HarbourLayout): Place => {
  const [boatX, boatY, boatZ] = BOAT_PLACE;
  return [boatX + shift, boatY + 1.25, boatZ];
};

/** The lanterns that hang over the water, and so show in it: the two at the pier's ends and the one on the mast. */
export const waterLanternsOf = (layout: HarbourLayout): readonly Place[] => [
  ...poleLanternsOf(layout),
  boatLanternOf(layout),
];

/**
 * Oil lanterns at every warehouse door, at both ends of the pier and on the boat's mast. By day they hang dark; at night
 * (the site's dark mode) the stage lights them, and their warm pools show on the boards and in the water.
 */
export const HarbourLanterns = ({ layout }: HarbourLanternsProps) => {
  const { warehouses } = layout;
  const onPoles = poleLanternsOf(layout);
  const hung: readonly Place[] = [...map(warehouses, doorLanternOf), boatLanternOf(layout)];
  const renderOnPole = (place: Place, index: number) => {
    const key = `pole-${index}`;
    return <Lantern key={key} place={place} hasPole={ON_POLE} />;
  };
  const renderHung = (place: Place, index: number) => {
    const key = `hung-${index}`;
    return <Lantern key={key} place={place} hasPole={HUNG} />;
  };
  const poleLanterns = map(onPoles, renderOnPole);
  const hungLanterns = map(hung, renderHung);
  return (
    <>
      {poleLanterns}
      {hungLanterns}
    </>
  );
};
