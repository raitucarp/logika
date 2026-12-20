import * as THREE from "three";

/** The words drawn on the stage (slot `{{n}}` of the stack tags: the number of crates). */
export interface HallWords {
  readonly stageIn: string;
  readonly stageOut: string;
  readonly sumi: string;
  readonly wahyu: string;
}

export interface HallBoxRig {
  readonly balance: number;
  readonly band: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
  readonly tag: THREE.Sprite;
  readonly cards: THREE.Group[];
  readonly curves: THREE.QuadraticBezierCurve3[];
  /** Flight progress of each card, 0 (on the table) → 1 (in the box). */
  readonly progress: number[];
  /** How many cards the box shows now. */
  shown: number;
}

export interface HallRig {
  readonly words: HallWords;
  readonly crates: { in: THREE.Group[]; out: THREE.Group[] };
  readonly slip: THREE.Group;
  readonly tags: { in: THREE.Sprite; out: THREE.Sprite; slip: THREE.Sprite };
  readonly boxes: HallBoxRig[];
  readonly labels: THREE.Sprite[];
  readonly bounds: THREE.Box3;
  /** Key of the slip on the table, so a new slip pops in. */
  slipKey: string;
  slipPop: number;
  last: number;
}
