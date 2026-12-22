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

interface ZincSheetProps {
  readonly width: number;
  readonly height: number;
  readonly position: Place;
  readonly rotation: Place;
}

interface NamedSheet extends ZincSheetProps {
  readonly key: string;
}

const ZINC_TEXTURE: DaluangTexture = "seng-bercat";
/** Seen from both faces: the roof from above, its underside from the terrace. */
const ZINC_LOOK = { ...DALUANG_MATERIALS.paintedZinc, side: DoubleSide };
/** Matches the tilt of the lean-to in DioramaHouse. */
const ROOF_TILT = 0.2;

/** Corrugated zinc over the walls and the lean-to, a little proud of the walls so the waves catch the light. */
const ZINC_SHEETS: readonly NamedSheet[] = [
  { key: "back", width: 4.4, height: 1.9, position: [-1.1, 1.65, -3.12], rotation: [0, 0, 0] },
  { key: "side", width: 3.4, height: 1.9, position: [-3.22, 1.65, -1.6], rotation: [0, Math.PI / 2, 0] },
  { key: "roof", width: 4.8, height: 1.9, position: [-1, 2.58, -2.35], rotation: [-Math.PI / 2 + ROOF_TILT, 0, 0] },
];

function ZincSheet({ width, height, position, rotation }: ZincSheetProps) {
  const geometry = useMemo(() => createCorrugatedSheet(width, height, metresPerTileOf(ZINC_TEXTURE)), [width, height]);
  return (
    <Scene.Mesh geometry={geometry} position={position} rotation={rotation} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={ZINC_LOOK} texture={ZINC_TEXTURE} />
    </Scene.Mesh>
  );
}

const renderSheet = ({ key, ...sheet }: NamedSheet) => <ZincSheet key={key} {...sheet} />;
const SHEETS = map(ZINC_SHEETS, renderSheet);

/** The painted, corrugated zinc of the kampung house. */
export const DioramaZinc = () => <>{SHEETS}</>;
