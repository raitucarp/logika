import * as THREE from "three";
import { constant, forEach } from "lodash-es";
import { match } from "ts-pattern";
import { BOX, RACK_TOP, RACK_Z, boxX } from "./integer-hall-layout";
import { CRATE_TONE, mesh, plain } from "./integer-hall-mesh";

/**
 * One balance box: four plank walls round an open top, and a painted band (red below zero, blue above, gold at
 * zero) whose own material glows when the box is hovered or clicked; an invisible hit box covers box and tag.
 */
export function makeBox(balance: number) {
  const group = new THREE.Group();
  const wood = plain(0xc9a46a, 0.7);
  const bandColor = match(Math.sign(balance))
    .with(-1, constant(CRATE_TONE.out))
    .with(1, constant(CRATE_TONE.in))
    .otherwise(constant(0xd9a520));
  const band = new THREE.MeshStandardMaterial({
    color: bandColor,
    roughness: 0.5,
    emissive: 0xffc04d,
    emissiveIntensity: 0,
  });
  const { width, height, depth } = BOX;
  const walls = [
    [width, height, 0.02, 0, depth / 2],
    [width, height, 0.02, 0, -depth / 2],
    [0.02, height, depth, width / 2, 0],
    [0.02, height, depth, -width / 2, 0],
  ];
  const addWall = ([first, second, third, x, z]: number[]) =>
    group.add(mesh(new THREE.BoxGeometry(first, second, third), wood, x, height / 2, z));
  forEach(walls, addWall);
  group.add(mesh(new THREE.BoxGeometry(width, 0.015, depth), wood, 0, 0.008, 0));
  group.add(mesh(new THREE.BoxGeometry(width + 0.006, 0.045, 0.024), band, 0, height * 0.62, depth / 2 + 0.002));
  const hit = mesh(
    new THREE.BoxGeometry(BOX.width + 0.1, 1.7, depth + 0.2),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    0,
    0.75,
    0
  );
  hit.userData.balance = balance;
  group.add(hit);
  group.position.set(boxX(balance), RACK_TOP, RACK_Z);
  return { group, band, hit };
}
