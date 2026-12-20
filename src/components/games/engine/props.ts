import * as THREE from "three";
import { times } from "lodash-es";
import { match } from "ts-pattern";
import { addAll } from "@/lib/three-add";
import { shadowed } from "./meshes";
import { makeRisoMaterial } from "./shaders/riso-material";

/**
 * Nusantara items used as set elements across the games. Every kind has a
 * distinct silhouette *and* colour so players can tell them apart at a glance
 * (and colour-blind players can rely on shape).
 */
export const TOKEN_KINDS = [
  "pala",
  "cengkih",
  "kayumanis",
  "lada",
  "bunga-lawang",
  "kunyit",
  "belimbing",
  "manggis",
  "rambutan",
  "mangga",
] as const;

export type TokenKind = (typeof TOKEN_KINDS)[number];

const BERRIES_AROUND = 3;

function starGeometry(points: number, outerRadius: number, innerRadius: number, depth: number) {
  const cornerCount = points * 2;
  const shape = new THREE.Shape();
  const drawStarCorner = (corner: number) => {
    const isOuter = corner % 2 === 0;
    const radius = isOuter ? outerRadius : innerRadius;
    const angle = (corner / cornerCount) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (corner === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  };
  times(cornerCount, drawStarCorner);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
  geometry.center();
  return geometry;
}

const meshOf = (geometry: THREE.BufferGeometry, color: string, y: number) => {
  const material = makeRisoMaterial({ color, roughness: 0.7, halftone: 0.3 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = y;
  return mesh;
};

const whenPala = () => [meshOf(new THREE.SphereGeometry(0.2, 18, 14), "#8a5a36", 0.2)];
const whenCengkih = () => [
  meshOf(new THREE.CylinderGeometry(0.035, 0.05, 0.34, 8), "#5b3524", 0.17),
  meshOf(new THREE.SphereGeometry(0.09, 10, 8), "#7a4630", 0.38),
];
const whenKayumanis = () => {
  const roll = meshOf(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 12, 1, true), "#a0613a", 0.1);
  roll.rotation.z = Math.PI / 2;
  roll.material.side = THREE.DoubleSide;
  return [roll];
};
const createBerry = (index: number) => {
  const isTopBerry = index === BERRIES_AROUND;
  const height = isTopBerry ? 0.21 : 0.09;
  const berry = meshOf(new THREE.SphereGeometry(0.08, 10, 8), "#2d2a26", height);
  const angle = index * 2.1;
  if (!isTopBerry) berry.position.set(Math.cos(angle) * 0.1, height, Math.sin(angle) * 0.1);
  return berry;
};
const whenLada = () => times(BERRIES_AROUND + 1, createBerry);
const whenBungaLawang = () => {
  const star = meshOf(starGeometry(8, 0.24, 0.1, 0.06), "#6b3a26", 0.06);
  star.rotation.x = -Math.PI / 2;
  return [star];
};
const whenKunyit = () => {
  const root = meshOf(new THREE.CapsuleGeometry(0.07, 0.3, 6, 10), "#e09a2b", 0.09);
  root.rotation.z = Math.PI / 2.4;
  return [root];
};
const whenBelimbing = () => {
  const star = meshOf(starGeometry(5, 0.26, 0.13, 0.16), "#e8c43a", 0.26);
  star.rotation.y = Math.PI / 5;
  return [star];
};
const whenManggis = () => [
  meshOf(new THREE.SphereGeometry(0.21, 18, 14), "#5a2a4a", 0.21),
  meshOf(new THREE.ConeGeometry(0.1, 0.08, 6), "#4a7c59", 0.43),
];
const whenRambutan = () => [meshOf(new THREE.IcosahedronGeometry(0.21, 1), "#c43a32", 0.21)];
const whenMangga = () => {
  const fruit = meshOf(new THREE.SphereGeometry(0.2, 18, 14), "#e0a63a", 0.2);
  fruit.scale.set(1, 0.85, 1.35);
  return [fruit];
};

function buildToken(kind: TokenKind): THREE.Object3D[] {
  return match(kind)
    .with("pala", whenPala)
    .with("cengkih", whenCengkih)
    .with("kayumanis", whenKayumanis)
    .with("lada", whenLada)
    .with("bunga-lawang", whenBungaLawang)
    .with("kunyit", whenKunyit)
    .with("belimbing", whenBelimbing)
    .with("manggis", whenManggis)
    .with("rambutan", whenRambutan)
    .with("mangga", whenMangga)
    .exhaustive();
}

/** A single item token, origin at its base, ready to place on a tile. */
export function makeToken(kind: TokenKind) {
  const group = new THREE.Group();
  const tokenParts = buildToken(kind);
  addAll(group, ...tokenParts);
  group.userData.kind = kind;
  return shadowed(group);
}

/** Simple stylised figure (body, head, conical hat) for player avatars. */
export function makeFigure(bodyColor: string, hatColor: string, skinColor = "#c99a74") {
  const group = new THREE.Group();
  const torso = meshOf(new THREE.CapsuleGeometry(0.2, 0.36, 6, 12), bodyColor, 0.42);
  const head = meshOf(new THREE.SphereGeometry(0.16, 16, 12), skinColor, 0.9);
  const caping = meshOf(new THREE.ConeGeometry(0.34, 0.18, 18), hatColor, 1.08);
  group.add(torso, head, caping);
  return shadowed(group);
}
