import React from "react";
import { Box } from "@react-three/drei";
import { DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import { WAREHOUSE_FRONT } from "./harbour-layout";

const { carvedWood } = DALUANG_MATERIALS;

/** The teak of the piles: a closed warehouse has its doorway boarded up with it. */
const PLANK_TEXTURE: DaluangTexture = "jati-1";
const PLANK_SIZE: [number, number, number] = [0.92, 0.11, 0.05];

interface PlankProps {
  readonly x: number;
  readonly turn: Place;
}

export const Plank = ({ x, turn }: PlankProps) => {
  const place: Place = [x, 0.46, WAREHOUSE_FRONT + 0.05];
  return (
    <Box args={PLANK_SIZE} position={place} rotation={turn} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={carvedWood} texture={PLANK_TEXTURE} />
    </Box>
  );
};
