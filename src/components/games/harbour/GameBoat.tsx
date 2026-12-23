import React, { useState } from "react";
import { Box, useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { BOAT_PLACE } from "./HarbourBoat";
import { harbourLabels } from "./harbour-labels.styles";
import type { HarbourLayout } from "./harbour-layout";
import { HarbourLabel } from "./HarbourLabel";
import { BoatContent } from "./HarbourTags";

interface GameBoatProps {
  readonly layout: HarbourLayout;
  /** What the boat is for, with its key: "Kapal · kembalikan (0)". */
  readonly label: string;
  readonly labelSize: number;
  readonly onPress: () => void;
}

/** The hull, the mast and a little water around them answer the pointer. */
const HIT_SIZE: [number, number, number] = [3.3, 1.6, 1.4];
const HIT_LIFT = 0.45;
/** The label flies just over the masthead. */
const LABEL_LIFT = 1.75;
const IS_HIT_AREA_DRAWN = false;

/** The moored perahu at play: it takes back crates no warehouse keeps, and with none chosen unloads the next one. */
export function GameBoat({ layout, label, labelSize, onPress }: GameBoatProps) {
  const [isPointedAt, setPointedAt] = useState(false);
  useCursor(isPointedAt);
  const [x, y, z] = BOAT_PLACE;
  const hitPlace: Place = [x + layout.shift, y + HIT_LIFT, z];
  const labelPlace: Place = [x + layout.shift, y + LABEL_LIFT, z];
  const press = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onPress();
  };
  const pointAt = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setPointedAt(true);
  };
  const pointAway = () => setPointedAt(false);
  const labelClassName = harbourLabels.boat({ state: isPointedAt ? "hovered" : "idle" });
  return (
    <>
      <Box
        args={HIT_SIZE}
        position={hitPlace}
        visible={IS_HIT_AREA_DRAWN}
        onClick={press}
        onPointerOver={pointAt}
        onPointerOut={pointAway}
      />
      <HarbourLabel place={labelPlace} size={labelSize} className={labelClassName}>
        <BoatContent label={label} isDetailed={isPointedAt} />
      </HarbourLabel>
    </>
  );
}
