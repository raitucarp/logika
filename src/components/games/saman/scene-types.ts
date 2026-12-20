import * as THREE from "three";
import { type Dancer } from "./dancer";
import { type Material } from "./rug";
import { type Plan } from "./plan";
import type { RoundInformation } from "./round";
import { type Sash } from "./sash";
import { buildScenery } from "./scenery";
import type { SashLook } from "./sash";

export interface CreateDancerEntryResult {
  id: string;
  group: THREE.Group;
  pose: (lean: number, clap: number, isLifted: boolean, deltaSeconds: number) => void;
}

export interface CreateRugEntryResult {
  id: string;
  group: THREE.Group;
  tag: THREE.Sprite;
  chip: THREE.Sprite;
  setRolled: (isRolled: boolean) => void;
  setChip: (text: string) => void;
  setRing: (color: string | null) => void;
}

export interface CreateSashEntryResult {
  set: (sashLook: SashLook | null) => void;
  drop: () => void;
}

export interface SceneLayer {
  plan: Plan | null;
  information: RoundInformation | null;
  scenery: ReturnType<typeof buildScenery> | null;
  rows: THREE.Group;
  dancers: Map<string, Dancer>;
  names: Map<string, THREE.Sprite>;
  rugs: Map<string, Material>;
  sashes: Map<string, Sash>;
  dots: THREE.Sprite[];
}
