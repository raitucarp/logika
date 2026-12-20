import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { place } from "./sculpt-coordinate-bridge";
import { FIRST_COLORS, brassMaterial, woodMaterial } from "./sculpt-coordinate-materials";

interface HangTripleLanternInput {
  layerX: number;
  layerY: number;
  layerZ: number;
}

function lantern(parent: THREE.Object3D, color: number, x: number, y: number, z: number) {
  const body = place(
    parent,
    new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 22, 18),
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.35,
        emissive: color,
        emissiveIntensity: 0.35,
        clearcoat: 0.6,
      })
    ),
    x,
    y,
    z
  );
  body.scale.y = 1.2;
  const capGeometry = new THREE.CylinderGeometry(0.06, 0.06, 0.03, 14);
  place(parent, new THREE.Mesh(capGeometry, brassMaterial()), x, y + 0.16, z);
  place(parent, new THREE.Mesh(capGeometry, brassMaterial()), x, y - 0.16, z);
}

const createPoint = (index: number) => {
  const createLayerPoints = (otherIndex: number) => {
    const createLanternPoint = (anotherIndex: number) => ({ layerX: index, layerY: otherIndex, layerZ: anotherIndex });
    return map(range(2), createLanternPoint);
  };
  return flatMap(range(2), createLayerPoints);
};

/** Step 5 · A³ as a tower: 2 × 2 × 2 lanterns, one per triple; colour follows the first coordinate. */
export function makeLanternTower(surface: SharedSurfacePack) {
  const group = new THREE.Group();
  const pole = woodMaterial(surface.rattanPBR, 0xc9a35d);
  const offs = [-0.26, 0.26];
  const placeTowerPolePair = (x: number) => {
    const placeOff = (z: number) =>
      place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.3, 12), pole), x * 1.45, 0.65, z * 1.45);
    return forEach(offs, placeOff);
  };
  forEach(offs, placeTowerPolePair);
  const placeTowerFloor = (y: number) =>
    place(group, new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.84), woodMaterial(surface.darkTeakPBR)), 0, y, 0);
  forEach([0.12, 0.62, 1.12], placeTowerFloor);
  const points = flatMap(range(2), createPoint);
  const hangTripleLantern = ({ layerX, layerY, layerZ }: HangTripleLanternInput) =>
    lantern(group, FIRST_COLORS[layerX], offs[layerX], 0.34 + layerY * 0.5, offs[layerZ]);
  forEach(points, hangTripleLantern);
  const roof = place(
    group,
    new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.38, 4), woodMaterial(surface.teakPBR)),
    0,
    1.5,
    0
  );
  roof.rotation.y = Math.PI / 4;
  return group;
}
