import type * as THREE from "three";
import type { Pegboard } from "./pegboard";
import type { spotsFor, Wide } from "./place";
import type { PortraitPlan } from "./plan";
import type { buildScenery } from "./scenery";
import type { Piece } from "./stations";

/** The parts of the workshop that are rebuilt per order or per arrangement. */
export interface SceneLayer {
  plan: PortraitPlan | null;
  wide: Wide;
  spots: ReturnType<typeof spotsFor>;
  scenery: ReturnType<typeof buildScenery> | null;
  rack: THREE.Group;
  boardKey: string;
  bench: Pegboard | null;
  group: THREE.Group;
  stations: Piece[];
  spools: Map<string, Piece>;
}
