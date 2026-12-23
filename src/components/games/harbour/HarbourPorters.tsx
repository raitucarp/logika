import React, { useMemo, type RefObject } from "react";
import { destinationPlaceOf } from "./crate-motion";
import { DIORAMA_LAYOUT, type HarbourLayout } from "./harbour-layout";
import { HarbourPorter } from "./HarbourPorter";
import type { HarbourState, Mark } from "./play/harbour-types";
import { BOAT_REACTIONS, QUAY_REACTIONS, boatPorterSpot, cueFrom, quayPorterSpot } from "./porter-motion";

interface HarbourPortersProps {
  readonly layout?: HarbourLayout;
  /** The game's latest state, when the harbour is being played: the porters answer what happens. */
  readonly latest?: RefObject<HarbourState>;
}

/** Two porters: one on the apron by the warehouses, one at the end of the pier where the boat unloads. */
export const HarbourPorters = ({ layout = DIORAMA_LAYOUT, latest }: HarbourPortersProps) => {
  const quaySpot = useMemo(() => quayPorterSpot(layout), [layout]);
  const boatSpot = useMemo(() => boatPorterSpot(layout), [layout]);
  if (!latest) {
    return (
      <>
        <HarbourPorter spot={quaySpot} />
        <HarbourPorter spot={boatSpot} />
      </>
    );
  }
  const placeOf = ({ place }: Mark) => destinationPlaceOf(layout, place);
  const quayCue = () => cueFrom(latest.current.marks, QUAY_REACTIONS, placeOf);
  const boatCue = () => cueFrom(latest.current.marks, BOAT_REACTIONS, placeOf);
  const gameClock = () => latest.current.now;
  return (
    <>
      <HarbourPorter spot={quaySpot} cueOf={quayCue} clockOf={gameClock} />
      <HarbourPorter spot={boatSpot} cueOf={boatCue} clockOf={gameClock} />
    </>
  );
};
