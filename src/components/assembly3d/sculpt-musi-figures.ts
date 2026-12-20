import * as THREE from "three";
import { place } from "./sculpt-mirror-shelf";
import { person } from "./sculpt-muncar-figures";
import type { MusiMaterials } from "./sculpt-musi-materials";

/** Pak Kemas Usman, the retired mathematics teacher: white shirt, black peci, seated on the bench, a glass of coffee. */
export function makeKemas(materials: MusiMaterials) {
  const group = person(materials.people, {
    shirt: materials.people.shirtWhite,
    lower: materials.people.dark,
    head: "peci",
    isSeated: true,
  });
  group.position.y = 0.16;
  return new THREE.Group().add(group);
}

/** Ayu, the university student: a teal shirt and a cream kerudung, a notebook held against her chest. */
export function makeAyu(materials: MusiMaterials) {
  const group = person(materials.people, { shirt: materials.tealShirt, lower: materials.people.dark, head: "scarf" });
  group.add(place(new THREE.BoxGeometry(0.1, 0.13, 0.02), materials.cup, 0, 0.5, 0.07));
  return group;
}

/** Mang Dullah, the pempek seller: a batik shirt and a cap, a round tray of pempek on one hand. */
export function makeDullah(materials: MusiMaterials) {
  const group = person(materials.people, { shirt: materials.people.batik, lower: materials.people.dark, head: "cap" });
  const tray = place(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 18), materials.people.boxWood, 0.12, 0.56, 0.05);
  const food = place(new THREE.SphereGeometry(0.05, 10, 8), materials.pempek, 0.12, 0.59, 0.05);
  food.scale.set(1.3, 0.5, 1);
  return group.add(tray, food);
}
