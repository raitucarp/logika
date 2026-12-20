import * as THREE from "three";
import { flatMap, forEach, fromPairs, map, times } from "lodash-es";
import { makeLabelSprite } from "./three-label";
import type { PosetNode } from "./order-poset-families";
import { addAll } from "@/lib/three-add";
import { DEPTH, front, makeTiers, TIER_HEIGHT, WIDTH } from "./order-terrace-scene-helpers";
export const STONE_BASE = new THREE.Color(0x9a958c);

export interface StoneRig {
  readonly id: string;
  readonly material: THREE.MeshStandardMaterial;
  readonly body: THREE.Mesh;
}

export interface StairRig {
  readonly from: string;
  readonly to: string;
  readonly material: THREE.MeshStandardMaterial;
}

export interface TerraceRig {
  readonly stones: StoneRig[];
  readonly stairs: StairRig[];
}

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x1d2a22, 0.95));
  const sun = new THREE.DirectionalLight(0xffe2b8, 1.8);
  sun.position.set(3.5, 7, 6);
  const rim = new THREE.DirectionalLight(0x8fd4c8, 0.5);
  rim.position.set(-5, 3, -5);
  scene.add(sun, rim);
}

const setPartCastShadow = (
  part:
    | THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>
    | THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>
    | THREE.Mesh<THREE.ConeGeometry, THREE.MeshStandardMaterial>
) => {
  part.castShadow = true;
};

/** A small stupa stone: square base, bell and finial. The bell is the pick target. */
function makeStone(id: string, label: string, material: THREE.MeshStandardMaterial) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.44), material);
  base.position.y = 0.07;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), material);
  body.position.y = 0.16;
  body.scale.set(1, 1.15, 1);
  body.userData.stoneId = id;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 10), material);
  finial.position.y = 0.48;
  forEach([base, body, finial], setPartCastShadow);
  const tag = makeLabelSprite(label, "#2b2a28", "#f6f0e4");
  tag.scale.set(0.62, 0.31, 1);
  tag.position.y = 0.82;
  group.add(base, body, finial, tag);
  return { group, body };
}

/** Stepping stones arching from one stupa up to the next (clearing the tier wall): one direct step of the order. */
function makeStair(from: THREE.Vector3, to: THREE.Vector3, material: THREE.MeshStandardMaterial) {
  const group = new THREE.Group();
  const stepCount = Math.max(4, Math.round(from.distanceTo(to) * 4));
  const createStep = (index: number) => {
    const progress = 0.16 + (0.68 * (index + 0.5)) / stepCount;
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.16), material);
    step.position.copy(from).lerp(to, progress);
    step.position.y += Math.sin(Math.PI * progress) * (to.y - from.y) * 0.65;
    step.lookAt(to.x, step.position.y, to.z);
    step.castShadow = true;
    return step;
  };
  addAll(group, ...times(stepCount, createStep));
  return group;
}

interface StupaSpot {
  node: PosetNode;
  position: THREE.Vector3;
}

/** Builds the sanctuary: tiers, one stupa per member at its height, a stairway per direct step. */
export function buildTerraceScene(
  scene: THREE.Scene,
  root: THREE.Group,
  layers: PosetNode[][],
  lines: [string, string][]
): TerraceRig {
  addLights(scene);
  root.add(makeTiers(layers.length));
  const createSpot = (row: PosetNode[], index: number) => {
    const placeNodeOnTier = (node: PosetNode, otherIndex: number): [string, StupaSpot] => {
      const gap = Math.min(1.3, (WIDTH - 1.2) / row.length);
      return [
        node.id,
        {
          node,
          position: new THREE.Vector3(
            (otherIndex - (row.length - 1) / 2) * gap,
            (index + 1) * TIER_HEIGHT,
            front(index, layers.length) - DEPTH / 2
          ),
        },
      ];
    };
    return map(row, placeNodeOnTier);
  };
  const spots = fromPairs(flatMap(layers, createSpot));
  const createStone = ({ node, position }: StupaSpot) => {
    const material = new THREE.MeshStandardMaterial({ color: STONE_BASE.clone(), roughness: 0.7 });
    const { group, body } = makeStone(node.id, node.text, material);
    group.position.copy(position);
    root.add(group);
    return { id: node.id, material, body };
  };
  const stones = map(Object.values(spots), createStone);
  const lift = new THREE.Vector3(0, 0.03, 0);
  const createStair = ([from, to]: [string, string]) => {
    const material = new THREE.MeshStandardMaterial({ color: 0xc9b48a, roughness: 0.75 });
    root.add(makeStair(spots[from].position.clone().add(lift), spots[to].position.clone().add(lift), material));
    return { from, to, material };
  };
  const stairs = map(lines, createStair);
  return { stones, stairs };
}
