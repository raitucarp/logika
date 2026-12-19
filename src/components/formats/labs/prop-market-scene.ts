import * as THREE from "three";
import { forEach, fromPairs, map, times } from "lodash-es";
import type { PropertiesArrow, PropertiesStall } from "@/data/schema/properties-lab";
import { makeLabelSprite } from "./three-label";
import { buildRibbons } from "./prop-market-ribbons";
import { addAll } from "@/lib/three-add";

const RING = 2.15;
const ROOF_TOP = 1.32;
const ROOF_COLORS = [0xd9543a, 0x1f8f8a, 0xe0a930, 0x6b5bb5, 0x3c8d4f];
const LABEL_HEX = ["#b8432c", "#0f766e", "#a8781c", "#5446a0", "#2f7140"];

/** Same placement rule as the 2D graph: clockwise from the back-left, on a ring around the square. */
export const stallAnchor = (i: number, count: number) => {
  const angle = -Math.PI / 2 - Math.PI / count + (i * 2 * Math.PI) / count;
  return new THREE.Vector3(Math.cos(angle) * RING, 0, Math.sin(angle) * RING);
};

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1b2433, 0.95));
  const key = new THREE.DirectionalLight(0xffe6c4, 1.7);
  key.position.set(4, 8, 5);
  const rim = new THREE.DirectionalLight(0x7fd8e8, 0.6);
  rim.position.set(-5, 3, -4);
  scene.add(key, rim);
}

/** Round market square: a teak plinth with a batik-gold rim and a lamp post in the middle. */
function makeSquare() {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.35, 0.24, 48), new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.7 }));
  deck.position.y = -0.12;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.28, 0.045, 10, 72), new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.25, metalness: 0.8 }));
  rim.rotation.x = Math.PI / 2;
  const tileMat = new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.8 });
  const tiles = times(12, (i) => {
    const tile = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.22), tileMat);
    const a = (i / 12) * Math.PI * 2;
    tile.position.set(Math.cos(a) * 1.05, 0.01, Math.sin(a) * 1.05);
    tile.rotation.y = -a;
    return tile;
  });
  g.add(deck, rim, ...tiles);
  return g;
}

/** A warung stall: counter, four bamboo poles and a pyramid roof in the stall's own colour. */
function makeStall(i: number) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.65 });
  const bamboo = new THREE.MeshStandardMaterial({ color: 0xd8b878, roughness: 0.55 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.42), wood);
  counter.position.y = 0.18;
  const poles = map([[-1, -1], [1, -1], [-1, 1], [1, 1]], ([sx, sz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 8), bamboo);
    pole.position.set(sx * 0.33, 0.43, sz * 0.24);
    return pole;
  });
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.58, 0.46, 4),
    new THREE.MeshStandardMaterial({ color: ROOF_COLORS[i % ROOF_COLORS.length], roughness: 0.45 })
  );
  roof.position.y = ROOF_TOP - 0.23;
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.78);
  g.add(counter, ...poles, roof);
  forEach(g.children, (part) => { part.castShadow = true; });
  return g;
}

/** Builds the market: square, stalls with letter tags, and one ribbon per ordered pair of stalls. */
export function buildMarketScene(scene: THREE.Scene, root: THREE.Group, stalls: PropertiesStall[], rel: PropertiesArrow[]) {
  addLights(scene);
  root.add(makeSquare());
  const anchors = map(stalls, (_, i) => stallAnchor(i, stalls.length));
  forEach(stalls, ({ id }, i) => {
    const stall = makeStall(i);
    stall.position.copy(anchors[i]);
    stall.lookAt(0, 0, 0);
    const tag = makeLabelSprite(id, LABEL_HEX[i % LABEL_HEX.length], "#ffffff");
    tag.scale.set(0.62, 0.31, 1);
    tag.position.set(anchors[i].x * 1.22, 0.5, anchors[i].z * 1.22);
    root.add(stall, tag);
  });
  const tops = fromPairs(map(stalls, ({ id }, i) => [id, anchors[i].clone().setY(ROOF_TOP)]));
  const ribbons = buildRibbons(map(stalls, "id"), tops, rel);
  addAll(root, ...map(ribbons, "group"));
  return ribbons;
}
