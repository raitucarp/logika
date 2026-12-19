import * as THREE from "three";
import { flatMap, forEach, fromPairs, map, range, times } from "lodash-es";
import { makeLabelSprite } from "./three-label";
import type { PosetNode } from "./ord-poset-math";
import { addAll } from "@/lib/three-add";

const TIER_H = 0.42;
const DEPTH = 0.95;
const WIDTH = 5.0;
export const STONE_BASE = new THREE.Color(0x9a958c);

export interface StoneRig {
  readonly id: string;
  readonly mat: THREE.MeshStandardMaterial;
  readonly body: THREE.Mesh;
}

export interface StairRig {
  readonly from: string;
  readonly to: string;
  readonly mat: THREE.MeshStandardMaterial;
}

export interface TerraceRig {
  readonly stones: StoneRig[];
  readonly stairs: StairRig[];
}

const front = (r: number, count: number) => (count * DEPTH) / 2 - r * DEPTH;

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x1d2a22, 0.95));
  const sun = new THREE.DirectionalLight(0xffe2b8, 1.8);
  sun.position.set(3.5, 7, 6);
  const rim = new THREE.DirectionalLight(0x8fd4c8, 0.5);
  rim.position.set(-5, 3, -5);
  scene.add(sun, rim);
}

/** The stepped hillside: one andesite tier per height, each set further back, with a moss lip on its edge. */
function makeTiers(count: number) {
  const g = new THREE.Group();
  const back = -(count * DEPTH) / 2 - 0.35;
  const moss = new THREE.MeshStandardMaterial({ color: 0x5f7d3a, roughness: 0.9 });
  forEach(range(count), (r) => {
    const top = (r + 1) * TIER_H;
    const depth = front(r, count) - back;
    const tier = new THREE.Mesh(
      new THREE.BoxGeometry(WIDTH - r * 0.35, top, depth),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(0x6f6a62).offsetHSL(0, 0, r * 0.03), roughness: 0.85 })
    );
    tier.position.set(0, top / 2, back + depth / 2);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(WIDTH - r * 0.35, 0.05, 0.12), moss);
    lip.position.set(0, top + 0.02, front(r, count) - 0.06);
    tier.receiveShadow = true;
    g.add(tier, lip);
  });
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.18, 48), new THREE.MeshStandardMaterial({ color: 0x3e5a35, roughness: 0.95 }));
  ground.position.y = -0.09;
  g.add(ground);
  return g;
}

/** A small stupa stone: square base, bell and finial. The bell is the pick target. */
function makeStone(id: string, label: string, mat: THREE.MeshStandardMaterial) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.44), mat);
  base.position.y = 0.07;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), mat);
  body.position.y = 0.16;
  body.scale.set(1, 1.15, 1);
  body.userData.stoneId = id;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 10), mat);
  finial.position.y = 0.48;
  forEach([base, body, finial], (part) => { part.castShadow = true; });
  const tag = makeLabelSprite(label, "#2b2a28", "#f6f0e4");
  tag.scale.set(0.62, 0.31, 1);
  tag.position.y = 0.82;
  g.add(base, body, finial, tag);
  return { g, body };
}

/** Stepping stones arching from one stupa up to the next (clearing the tier wall): one direct step of the order. */
function makeStair(from: THREE.Vector3, to: THREE.Vector3, mat: THREE.MeshStandardMaterial) {
  const g = new THREE.Group();
  const n = Math.max(4, Math.round(from.distanceTo(to) * 4));
  addAll(g, 
    ...times(n, (k) => {
      const t = 0.16 + (0.68 * (k + 0.5)) / n;
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.16), mat);
      step.position.copy(from).lerp(to, t);
      step.position.y += Math.sin(Math.PI * t) * (to.y - from.y) * 0.65;
      step.lookAt(to.x, step.position.y, to.z);
      step.castShadow = true;
      return step;
    })
  );
  return g;
}

/** Builds the sanctuary: tiers, one stupa per member at its height, a stairway per direct step. */
export function buildTerraceScene(scene: THREE.Scene, root: THREE.Group, layers: PosetNode[][], lines: [string, string][]): TerraceRig {
  addLights(scene);
  root.add(makeTiers(layers.length));
  const spots = fromPairs(
    flatMap(layers, (row, r) =>
      map(row, (n, i) => {
        const gap = Math.min(1.3, (WIDTH - 1.2) / row.length);
        return [n.id, { node: n, pos: new THREE.Vector3((i - (row.length - 1) / 2) * gap, (r + 1) * TIER_H, front(r, layers.length) - DEPTH / 2) }];
      })
    )
  );
  const stones = map(Object.values(spots), ({ node, pos }) => {
    const mat = new THREE.MeshStandardMaterial({ color: STONE_BASE.clone(), roughness: 0.7 });
    const { g, body } = makeStone(node.id, node.text, mat);
    g.position.copy(pos);
    root.add(g);
    return { id: node.id, mat, body };
  });
  const lift = new THREE.Vector3(0, 0.03, 0);
  const stairs = map(lines, ([from, to]) => {
    const mat = new THREE.MeshStandardMaterial({ color: 0xc9b48a, roughness: 0.75 });
    root.add(makeStair(spots[from].pos.clone().add(lift), spots[to].pos.clone().add(lift), mat));
    return { from, to, mat };
  });
  return { stones, stairs };
}
