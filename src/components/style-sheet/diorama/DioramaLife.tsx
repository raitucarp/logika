import React, { useRef } from "react";
import { Box, Sphere } from "@react-three/drei";
import { useFrame, type RootState } from "@react-three/fiber";
import { map, range } from "lodash-es";
import type { Group, Mesh } from "three";
import { DaluangPaint } from "@/components/daluang/DaluangSurface";
import { useStageMotion } from "@/components/daluang/stage-motion";
import * as Scene from "@/components/ui/Scene";
import type { Place } from "./DioramaBlock";

interface PuffProps {
  /** Where in its rise this puff starts, from 0 to 1, so the column is never empty. */
  readonly offset: number;
}

interface BirdProps {
  readonly offset: number;
}

const PUFF_COUNT = 7;
/** When the scene must hold still, it holds the pose it has this many seconds in. */
const STILL_SECONDS = 3;
const timeOf = (clockSeconds: number, isMoving: boolean) => (isMoving ? clockSeconds : STILL_SECONDS);
/** The mouth of the stove, where the smoke leaves it. */
const CHIMNEY: Place = [2.2, 0.75, -2.3];
const PUFF_ARGUMENTS: [number, number, number] = [1, 12, 10];
/** Seconds for one puff to rise and fade. */
const RISE_SECONDS = 7;
const RISE_HEIGHT = 2.6;
/** The evening breeze leans the smoke away from the low sun. */
const DRIFT: Place = [-1.1, 0, 0.5];
/** Wood smoke against the paper: a grey wash leaning to nila, dark enough to read on daluang. */
const SMOKE_LOOK = { color: "#a9bcc4", roughness: 1, transparent: true, depthWrite: false, opacity: 0.7 };

const BIRD_COUNT = 2;
/** High over the side wall, where the birds show dark against the paper instead of the dark roof. */
const FLOCK_CENTRE: Place = [-2.2, 4, -0.2];
const FLOCK_RADIUS = 1.2;
/** Seconds for one slow circle over the yard. */
const CIRCLE_SECONDS = 22;
const FLAP_SPEED = 9;
const WING_SIZE: Place = [0.55, 0.02, 0.14];
interface Wing {
  readonly place: Place;
  readonly turn: Place;
}

/** Two wings raised in a shallow V, the swallow's shape from above. */
const WINGS_SPREAD: readonly Wing[] = [
  { place: [-0.26, 0.04, 0], turn: [0, 0, -0.3] },
  { place: [0.26, 0.04, 0], turn: [0, 0, 0.3] },
];
const BIRD_LOOK = { color: "#2b2f3a", roughness: 0.9 };

/** One puff of smoke: rising, swelling, leaning in the breeze and thinning until it is gone. */
function Puff({ offset }: PuffProps) {
  const puff = useRef<Mesh>(null);
  const isMoving = useStageMotion();
  const rise = ({ clock }: RootState) => {
    const current = puff.current;
    if (!current) return;
    const along = (timeOf(clock.elapsedTime, isMoving) / RISE_SECONDS + offset) % 1;
    const [x, y, z] = CHIMNEY;
    const [driftX, , driftZ] = DRIFT;
    current.position.set(x + driftX * along * along, y + RISE_HEIGHT * along, z + driftZ * along * along);
    /* Swells as it rises, then thins away to nothing near the top. */
    current.scale.setScalar((0.12 + 0.45 * along) * Math.min(along * 8, 1) * Math.min((1 - along) * 4, 1));
  };
  useFrame(rise);
  return (
    <Sphere ref={puff} args={PUFF_ARGUMENTS} position={CHIMNEY}>
      <DaluangPaint look={SMOKE_LOOK} />
    </Sphere>
  );
}

const renderWing = ({ place, turn }: Wing, index: number) => (
  <Box key={index} args={WING_SIZE} position={place} rotation={turn}>
    <DaluangPaint look={BIRD_LOOK} />
  </Box>
);
const WINGS = map(WINGS_SPREAD, renderWing);

/** A swallow circling slowly over the yard, as they do when the evening insects rise. */
function Bird({ offset }: BirdProps) {
  const bird = useRef<Group>(null);
  const isMoving = useStageMotion();
  const fly = ({ clock }: RootState) => {
    const current = bird.current;
    if (!current) return;
    const seconds = timeOf(clock.elapsedTime, isMoving);
    const angle = (seconds / CIRCLE_SECONDS + offset) * Math.PI * 2;
    const [x, y, z] = FLOCK_CENTRE;
    current.position.set(
      x + Math.cos(angle) * FLOCK_RADIUS,
      y + Math.sin(angle * 3) * 0.2,
      z + Math.sin(angle) * FLOCK_RADIUS
    );
    current.rotation.set(Math.sin(seconds * FLAP_SPEED + offset) * 0.15, -angle, 0);
    /* Seen from above, a wingbeat is the wings drawing in and spreading out again. */
    current.scale.x = 0.55 + 0.45 * Math.abs(Math.sin(seconds * FLAP_SPEED + offset * 5));
  };
  useFrame(fly);
  return <Scene.Group ref={bird}>{WINGS}</Scene.Group>;
}

const renderPuff = (index: number) => {
  const offset = index / PUFF_COUNT;
  return <Puff key={index} offset={offset} />;
};
const PUFFS = map(range(PUFF_COUNT), renderPuff);
const renderBird = (index: number) => {
  const offset = index / BIRD_COUNT + 0.13;
  return <Bird key={index} offset={offset} />;
};
const BIRDS = map(range(BIRD_COUNT), renderBird);

/** What moves in the diorama besides the wind in the cloth and leaves: smoke from the stove, and two swallows. */
export const DioramaLife = () => (
  <>
    {PUFFS}
    {BIRDS}
  </>
);
