import React, { useMemo } from "react";
import { map } from "lodash-es";
import { DoubleSide } from "three";
import { createCorrugatedSheet } from "@/components/daluang/corrugated-sheet";
import { DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { metresPerTileOf } from "@/components/daluang/world-scaled-box";
import * as Scene from "@/components/ui/Scene";
import type { Place } from "./DioramaBlock";

export interface ZincSheetProps {
  /** Each sheet came from a different shop or year, as on any kampung house. */
  readonly texture: DaluangTexture;
  readonly width: number;
  readonly height: number;
  readonly position: Place;
  readonly rotation: Place;
  /** How far the middle has sunk between its supports, in metres. */
  readonly sag?: number;
}

interface NamedSheet extends ZincSheetProps {
  readonly key: string;
}

/** Seen from both faces: the roof from above, its underside from the terrace. */
/**
 * Weathered paint, not bare metal: matte zinc stays a quiet, light mass instead of the darkest thing in the yard. A
 * grey-green glaze dulls the rust to brown, so the soga cloth keeps the only warm colour that calls the eye.
 */
const ZINC_LOOK = {
  ...DALUANG_MATERIALS.paintedZinc,
  color: "#b3c2ba",
  metalness: 0.05,
  roughness: 0.85,
  side: DoubleSide,
};
/** Matches the tilt of the lean-to in DioramaHouse. */
const ROOF_TILT = 0.2;

/**
 * Corrugated zinc over the walls and the lean-to, a little proud of the walls so the waves catch the light. The roof
 * reaches well past the posts, as a kampung eave does against the rain, and has sagged with the years.
 */
const ZINC_SHEETS: readonly NamedSheet[] = [
  { key: "back", texture: "seng-2", width: 4.4, height: 1.9, position: [-1.1, 1.65, -3.12], rotation: [0, 0, 0] },
  {
    key: "side",
    texture: "seng-1",
    width: 3.4,
    height: 1.9,
    position: [-3.22, 1.65, -1.6],
    rotation: [0, Math.PI / 2, 0],
  },
  {
    key: "roof",
    texture: "seng-bercat",
    width: 5.3,
    height: 2.35,
    position: [-1, 2.535, -2.13],
    sag: 0.09,
    rotation: [-Math.PI / 2 + ROOF_TILT, 0, 0],
  },
];

export function ZincSheet({ texture, width, height, position, rotation, sag }: ZincSheetProps) {
  const geometry = useMemo(
    () => createCorrugatedSheet(width, height, metresPerTileOf(texture), sag),
    [width, height, texture, sag]
  );
  return (
    <Scene.Mesh geometry={geometry} position={position} rotation={rotation} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={ZINC_LOOK} texture={texture} />
    </Scene.Mesh>
  );
}

const renderSheet = ({ key, ...sheet }: NamedSheet) => <ZincSheet key={key} {...sheet} />;
const SHEETS = map(ZINC_SHEETS, renderSheet);

/** The painted, corrugated zinc of the kampung house. */
export const DioramaZinc = () => <>{SHEETS}</>;
