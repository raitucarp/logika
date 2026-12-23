import React, { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { map } from "lodash-es";
import type { Group } from "three";
import { useStageMotion } from "@/components/daluang/stage-motion";
import * as Scene from "@/components/ui/Scene";
import { departurePose } from "./crate-motion";
import { CrateBody } from "./OpenCrate";
import type { HarbourLayout } from "./harbour-layout";
import { HarbourSetup } from "./harbour-setup";
import type { Departure, HarbourState } from "./play/harbour-types";

interface GameDeparturesProps {
  readonly departures: readonly Departure[];
  readonly layout: HarbourLayout;
  readonly latest: RefObject<HarbourState>;
}

interface LeavingCrateProps extends Omit<GameDeparturesProps, "departures"> {
  readonly departure: Departure;
}

/** A crate on its way out; with motion turned off it is simply gone. */
const LeavingCrate = ({ departure, layout, latest }: LeavingCrateProps) => {
  const group = useRef<Group>(null);
  const isMoving = useStageMotion();
  const fly = () => {
    if (group.current) HarbourSetup.pose(group.current, departurePose(layout, departure, latest.current.now));
  };
  useFrame(fly);
  return (
    <Scene.Group ref={group} visible={isMoving}>
      <CrateBody items={departure.crate.items} />
    </Scene.Group>
  );
};

/** Crates flying into warehouses, back aboard, or tipping into the sea. */
export function GameDepartures({ departures, layout, latest }: GameDeparturesProps) {
  const renderDeparture = (departure: Departure) => (
    <LeavingCrate key={departure.crate.id} departure={departure} layout={layout} latest={latest} />
  );
  const leaving = map(departures, renderDeparture);
  return <>{leaving}</>;
}
