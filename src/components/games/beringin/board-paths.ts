import * as THREE from "three";
import { type GhostView } from "./knots";
import { dropObject } from "./sprites";
import { type TwigShape, type TwigView } from "./twigs";

type Resolve = (value: void | PromiseLike<void>) => void;

export interface AddGhostBudInput {
  id: string;
  text: string;
  at: THREE.Vector3;
}

/**
 * The growing banyan on the board: knots, twigs between them (the trunk and
 * aerial roots reach the soil), pale ghost buds for successors still to
 * grow, "…" marks where growth goes on forever, and the soil mound where a
 * root is planted.
 */
export const SOIL = "#6b4a2f";

/** Ends and look of a twig from a lower knot (or the soil, when `from` is null) up to a knot. */
export function twigPath(
  from: THREE.Vector3 | null,
  to: THREE.Vector3,
  bend = 0
): [THREE.Vector3, THREE.Vector3, TwigShape] {
  if (!from) return [new THREE.Vector3(to.x, -0.05, 0), to.clone().setY(to.y - 0.2), { radius: 0.17 }];
  const depth = Math.max(0, Math.round((to.y - 0.8) / 1.2));
  return [
    from.clone().setY(from.y + 0.1),
    to.clone().setY(to.y - 0.2),
    { bend, radius: Math.max(0.045, 0.1 - depth * 0.014) },
  ];
}

/** An aerial root hanging from a knot down into the soil beside it. */
export const aerialPath = (at: THREE.Vector3): [THREE.Vector3, THREE.Vector3, TwigShape] => [
  at.clone().add(new THREE.Vector3(0.12, -0.12, 0)),
  new THREE.Vector3(at.x + 0.55, 0.0, 0.2),
  { bend: -0.25, radius: 0.05 },
];

export interface ExtrasState {
  dots: THREE.Sprite[];
  fading: TwigView[];
}

export const isSpriteChild = (child: THREE.Object3D) => child instanceof THREE.Sprite;

export const waitBeforeWithering = (resolve: Resolve) => setTimeout(resolve, 380);

export const dropObjectForSetGhosts = ({ group }: GhostView) => dropObject(group);

export type RemoveTwigHow = "cut" | "wither";
