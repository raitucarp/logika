import * as THREE from "three";
import { type Card } from "./card";
import { type Cord } from "./cord";
import { type Plan } from "./plan";
import type { RoundInformation } from "./round";
import { buildScenery } from "./scenery";
import { type Sign } from "./sign";
import type { Entry } from "./card";

export interface PairSignWithIdResult {
  id: string;
  group: THREE.Group;
  tile: THREE.Sprite;
  tag: THREE.Sprite | null;
  setRing: (color: string | null) => void;
  hop: () => number;
  pose: (isPicked: boolean, glyphY: number, deltaSeconds: number, elapsed: number) => void;
}

export interface PairCardWithIdResult {
  id: string;
  group: THREE.Group;
  spell: THREE.Sprite;
  setEntry: ({ glyph, text, isFilled }: Entry) => void;
  placeChip: (at: THREE.Vector3, textScale: number) => void;
  setRing: (color: string | null) => void;
}

interface Ends {
  readonly from: THREE.Vector3;
  readonly to: THREE.Vector3;
  readonly color: string;
  readonly isBold?: boolean;
}

export interface PairSignWithCordResult {
  set: (ends: Ends | null) => void;
  drop: () => void;
}

export interface SceneLayer {
  plan: Plan | null;
  information: RoundInformation | null;
  scenery: ReturnType<typeof buildScenery> | null;
  rows: THREE.Group;
  signs: Map<string, Sign>;
  cards: Map<string, Card>;
  spellingCords: Map<string, Cord>;
  dictionaryCords: Map<string, Cord>;
  dots: THREE.Sprite[];
}
