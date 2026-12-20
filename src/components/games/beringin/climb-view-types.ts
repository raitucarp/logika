import * as THREE from "three";
import { type KidRow } from "./climb-kids";
import { type KnotView } from "./knots";
import { type TwigView } from "./twigs";

export interface ClimbViewState {
  current: THREE.Vector3;
  knots: KnotView[];
  twigs: TwigView[];
  row: KidRow | null;
  isBob: boolean;
}
