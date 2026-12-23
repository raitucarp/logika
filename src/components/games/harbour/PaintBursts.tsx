import React, { useRef, type RefObject } from "react";
import { Sphere, Torus } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { map, range } from "lodash-es";
import type { Group } from "three";
import { DaluangPaint } from "@/components/daluang/DaluangSurface";
import type { StandardLook } from "@/components/daluang/InkMaterial";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { HarbourSetup } from "./harbour-setup";
import type { HarbourState, Mark, MarkKind } from "./play/harbour-types";

export interface MarkProps {
  readonly mark: Mark;
  readonly place: Place;
  readonly latest: RefObject<HarbourState>;
}

interface FlakeProps extends MarkProps {
  readonly flake: Flake;
}

interface Flake {
  readonly direction: Place;
  readonly speed: number;
}

const FLAKE_COUNT = 9;
const FLAKE_ARGUMENTS: [number, number, number] = [0.045, 8, 6];
const GRAVITY = 5.5;
const BURST_SECONDS = 0.7;
const RIPPLE_ARGUMENTS: [number, number, number, number] = [0.3, 0.018, 6, 40];
const RIPPLE_TURN: Place = [Math.PI / 2, 0, 0];
const SEA_LEVEL = -0.37;
const SPLASH_REACH = 0.45;
const paintOf = (color: string): StandardLook => ({ color, roughness: 0.7, metalness: 0 });
const BURST_PAINT: Readonly<Record<MarkKind, StandardLook>> = {
  miss: paintOf(DALUANG_COLORS.soga),
  gain: paintOf(DALUANG_COLORS.gold),
  return: paintOf(DALUANG_COLORS.nila),
  splash: paintOf(DALUANG_COLORS.paper),
  join: paintOf(DALUANG_COLORS.gold),
};
/** Flakes fan out evenly around the spot, each a little faster or slower than the next. */
const flakeOf = (index: number): Flake => {
  const turn = (index / FLAKE_COUNT) * Math.PI * 2;
  return { direction: [Math.cos(turn), 1.4, Math.sin(turn)], speed: 1.1 + (index % 3) * 0.35 };
};
const FLAKES = map(range(FLAKE_COUNT), flakeOf);

const ageOf = (latest: RefObject<HarbourState>, { at }: Mark) => latest.current.now - at;

/** One flake of paint thrown up where something happened, falling back as it shrinks. */
const FlakeOfPaint = ({ mark, place: [x, y, z], latest, flake }: FlakeProps) => {
  const body = useRef<Group>(null);
  const [towardX, upward, towardZ] = flake.direction;
  const fly = () => {
    const age = ageOf(latest, mark);
    const reach = flake.speed * age;
    const position: Place = [
      x + towardX * reach * 0.6,
      y + upward * reach - GRAVITY * age * age * 0.5,
      z + towardZ * reach * 0.6,
    ];
    if (body.current)
      HarbourSetup.pose(body.current, { position, scale: Math.max(0, 1 - age / BURST_SECONDS), roll: 0 });
  };
  useFrame(fly);
  return (
    <Scene.Group ref={body}>
      <Sphere args={FLAKE_ARGUMENTS}>
        <DaluangPaint look={BURST_PAINT[mark.kind]} />
      </Sphere>
    </Scene.Group>
  );
};

/** Flakes of paint thrown up where something happened: gold at a door, soga at a mistake, nila at the boat. */
export const Burst = (props: MarkProps) => {
  const renderFlake = (flake: Flake, index: number) => <FlakeOfPaint key={index} {...props} flake={flake} />;
  const flakes = map(FLAKES, renderFlake);
  return <>{flakes}</>;
};

/** A ring spreading on the water where a crate went in. */
export const Ripple = ({ mark, place: [x, , z], latest }: MarkProps) => {
  const ring = useRef<Group>(null);
  const spread = () => {
    const position: Place = [x + SPLASH_REACH, SEA_LEVEL, z];
    if (ring.current) HarbourSetup.pose(ring.current, { position, scale: 0.4 + ageOf(latest, mark) * 2.2, roll: 0 });
  };
  useFrame(spread);
  return (
    <Scene.Group ref={ring}>
      <Torus args={RIPPLE_ARGUMENTS} rotation={RIPPLE_TURN}>
        <DaluangPaint look={BURST_PAINT.splash} />
      </Torus>
    </Scene.Group>
  );
};
