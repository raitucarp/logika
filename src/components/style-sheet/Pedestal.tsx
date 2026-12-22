import React from "react";
import { Cylinder } from "@react-three/drei";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import * as Scene from "@/components/ui/Scene";
import { DaluangSurface } from "@/components/daluang/DaluangSurface";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";

export type Position = [number, number, number];

interface PedestalProps extends React.PropsWithChildren {
  readonly position: Position;
}

const PLINTH_TEXTURE: DaluangTexture = "batu-andesit";
const PLINTH_ARGUMENTS: [number, number, number, number] = [0.95, 1.05, 0.4, 48];
const PLINTH_POSITION: Position = [0, 0.2, 0];
const ON_TOP: Position = [0, 0.4, 0];

/** A stone plinth that lifts one specimen of the style sheet off the ground. */
export const Pedestal = ({ position, children }: PedestalProps) => (
  <Scene.Group position={position}>
    <Cylinder args={PLINTH_ARGUMENTS} position={PLINTH_POSITION} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={DALUANG_MATERIALS.riverStone} texture={PLINTH_TEXTURE} />
    </Cylinder>
    <Scene.Group position={ON_TOP}>{children}</Scene.Group>
  </Scene.Group>
);
