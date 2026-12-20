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
export const stallAnchor = (index: number, count: number) => {
  const angle = -Math.PI / 2 - Math.PI / count + (index * 2 * Math.PI) / count;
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
  const group = new THREE.Group();
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(3.25, 3.35, 0.24, 48),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.7 })
  );
  deck.position.y = -0.12;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(3.28, 0.045, 10, 72),
    new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.25, metalness: 0.8 })
  );
  rim.rotation.x = Math.PI / 2;
  const tileMaterial = new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.8 });
  const createTile = (index: number) => {
    const tile = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.22), tileMaterial);
    const angle = (index / 12) * Math.PI * 2;
    tile.position.set(Math.cos(angle) * 1.05, 0.01, Math.sin(angle) * 1.05);
    tile.rotation.y = -angle;
    return tile;
  };
  const tiles = times(12, createTile);
  group.add(deck, rim, ...tiles);
  return group;
}

const setPartCastShadow = (part: THREE.Object3D) => {
  part.castShadow = true;
};

/** A warung stall: counter, four bamboo poles and a pyramid roof in the stall's own colour. */
function makeStall(index: number) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.65 });
  const bamboo = new THREE.MeshStandardMaterial({ color: 0xd8b878, roughness: 0.55 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.42), wood);
  counter.position.y = 0.18;
  const createPole = ([screenX, size]: number[]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 8), bamboo);
    pole.position.set(screenX * 0.33, 0.43, size * 0.24);
    return pole;
  };
  const poles = map(
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    createPole
  );
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.58, 0.46, 4),
    new THREE.MeshStandardMaterial({ color: ROOF_COLORS[index % ROOF_COLORS.length], roughness: 0.45 })
  );
  roof.position.y = ROOF_TOP - 0.23;
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.78);
  group.add(counter, ...poles, roof);
  forEach(group.children, setPartCastShadow);
  return group;
}

/** Builds the market: square, stalls with letter tags, and one ribbon per ordered pair of stalls. */
export function buildMarketScene(
  scene: THREE.Scene,
  root: THREE.Group,
  stalls: PropertiesStall[],
  relation: PropertiesArrow[]
) {
  addLights(scene);
  root.add(makeSquare());
  const createAnchor = (_: PropertiesStall, index: number) => stallAnchor(index, stalls.length);
  const anchors = map(stalls, createAnchor);
  const addStall = ({ id }: PropertiesStall, index: number) => {
    const stall = makeStall(index);
    stall.position.copy(anchors[index]);
    stall.lookAt(0, 0, 0);
    const tag = makeLabelSprite(id, LABEL_HEX[index % LABEL_HEX.length], "#ffffff");
    tag.scale.set(0.62, 0.31, 1);
    tag.position.set(anchors[index].x * 1.22, 0.5, anchors[index].z * 1.22);
    root.add(stall, tag);
  };
  forEach(stalls, addStall);
  const createTop = ({ id }: PropertiesStall, index: number): [string, THREE.Vector3] => [
    id,
    anchors[index].clone().setY(ROOF_TOP),
  ];
  const tops = fromPairs(map(stalls, createTop));
  const ribbons = buildRibbons(map(stalls, "id"), tops, relation);
  addAll(root, ...map(ribbons, "group"));
  return ribbons;
}
