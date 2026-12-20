import * as THREE from "three";
import { compact, map, size } from "lodash-es";
import type { EquivalenceHouse } from "@/data/schema/equivalence-lab";
import { classHex, NEUTRAL_HEX } from "./equivalence-palette";
import { clusterCentre, clusterRadius, clusterSpots, ringSpot } from "./equivalence-village-layout";
import { classIndexOf } from "./equivalence-relation-math";
import { makeNgadaHouse, makeNgadhu, makeTerracedPlaza } from "./equivalence-village-props";
import { addAll } from "@/lib/three-add";

export interface VillageHouse {
  readonly id: string;
  readonly group: THREE.Group;
  /** The woe's ikat band and door cloth: coloured by kin group, glows when lit. */
  readonly ikat: THREE.MeshStandardMaterial;
  readonly lamp: THREE.MeshStandardMaterial;
  readonly base: THREE.Color;
  readonly ring: THREE.Vector3;
  readonly cluster: THREE.Vector3;
  readonly hits: THREE.Mesh[];
}

export interface VillageMaterial {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
  /** The group's ngadhu, grown with the cloth (absent for a one-house group, whose house stands in the middle). */
  readonly ngadhu: THREE.Group | null;
}

export interface VillageRig {
  readonly houses: VillageHouse[];
  readonly cloths: VillageMaterial[];
}

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1b2433, 0.95));
  const key = new THREE.DirectionalLight(0xffe6c4, 1.6);
  key.position.set(4, 8, 5);
  const rim = new THREE.DirectionalLight(0x7fd8e8, 0.55);
  rim.position.set(-5, 3, -4);
  scene.add(key, rim);
}

/** A spread of ikat cloth under one kin group, in the group's dye, with the group's ngadhu in the middle. */
function makeMaterial(groupIndex: number, count: number, members: number): VillageMaterial {
  const material = new THREE.MeshStandardMaterial({
    color: classHex(groupIndex),
    roughness: 0.85,
    transparent: true,
    opacity: 0,
  });
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(clusterRadius(members) + 0.36, clusterRadius(members) + 0.4, 0.03, 40),
    material
  );
  const centre = clusterCentre(groupIndex, count);
  mesh.position.copy(centre).setY(0.015);
  const ngadhu = members > 1 ? makeNgadhu(classHex(groupIndex)) : null;
  if (ngadhu) {
    ngadhu.position.copy(centre).setY(0.03);
    ngadhu.scale.setScalar(0.001);
  }
  return { mesh, material, ngadhu };
}

/**
 * Builds the village for one relation. `classes` are the kin groups when the relation is an
 * equivalence (houses then gather onto their cloths), or `null` (houses stay on the ring).
 */
export function buildVillageScene(
  scene: THREE.Scene,
  root: THREE.Group,
  houses: EquivalenceHouse[],
  classes: string[][] | null
): VillageRig {
  addLights(scene);
  root.add(makeTerracedPlaza());
  const spots = classes ? clusterSpots(classes) : {};
  const createHouse = ({ id }: EquivalenceHouse, index: number) => {
    const hex = classes ? classHex(classIndexOf(classes, id)) : NEUTRAL_HEX;
    const built = makeNgadaHouse(id, hex);
    const ring = ringSpot(index, size(houses));
    built.group.position.copy(ring);
    built.group.lookAt(0, 0, 0);
    root.add(built.group);
    return { id, ...built, base: new THREE.Color(hex), ring, cluster: spots[id] ?? ring };
  };
  const kinClasses = classes ?? [];
  const createKinCloth = (kinClass: string[], index: number) => makeMaterial(index, size(kinClasses), size(kinClass));
  const rig: VillageRig = {
    houses: map(houses, createHouse),
    cloths: map(kinClasses, createKinCloth),
  };
  addAll(root, ...map(rig.cloths, "mesh"), ...compact(map(rig.cloths, "ngadhu")));
  return rig;
}
