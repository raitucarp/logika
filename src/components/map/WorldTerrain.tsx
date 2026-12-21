import React from "react";
import { DECORATIVE_ALT, LAZY_LOADING } from "@/components/ui/attributes";
import { WORLD } from "./world-data";
import { worldMap as worldMapStyles } from "./WorldMap.styles";

const TERRAIN_RASTER = "/images/site/benua-nalar.webp";
const TERRAIN_VECTOR = "/images/site/benua-nalar.svg";
/** Dragging moves the map, so the picture itself must not be picked up. */
const TERRAIN_IMAGE = { width: WORLD.width, height: WORLD.height, draggable: false } as const;

interface WorldTerrainProps {
  readonly isMoving: boolean;
}

/** The painted terrain, shown at once. */
const RasterTerrain = () => (
  <img src={TERRAIN_RASTER} alt={DECORATIVE_ALT} {...TERRAIN_IMAGE} className={worldMapStyles.terrain()} />
);

interface VectorTerrainProps {
  readonly isResting: boolean;
}

/** The sharp vector terrain, loaded later and faded in while the map rests. */
const VectorTerrain = ({ isResting }: VectorTerrainProps) => (
  <img
    src={TERRAIN_VECTOR}
    alt={DECORATIVE_ALT}
    {...TERRAIN_IMAGE}
    loading={LAZY_LOADING}
    className={worldMapStyles.terrain({ resting: isResting })}
  />
);

/**
 * The printed land. Decorative: every realm on it is also a button above. The raster scales smoothly
 * while the map moves; the vector version sharpens it once the map is still.
 */
export function WorldTerrain({ isMoving }: WorldTerrainProps) {
  const isResting = !isMoving;
  return (
    <>
      <RasterTerrain />
      <VectorTerrain isResting={isResting} />
    </>
  );
}
