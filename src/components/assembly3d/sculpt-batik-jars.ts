import * as THREE from "three";
import { forEach, includes, map, uniq } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { CLOTH_H, CLOTH_W, GRID, VALUES, cellAt, moriSheet, waxDot, type BatikMats } from "./sculpt-batik-mats";

/** The dye of each row: nila (indigo), soga (brown), mengkudu (red), first row lowest. */
const DYES = [0x2d3a8c, 0x8a5a2b, 0xa8322b];
/** f[A] = ran f: the rows that carry a dot. */
const HIT = uniq(VALUES);
const SHEET_Y = 0.2 + CLOTH_H / 2;

/** A clay tempayan; an open one shows its dye and a gold ring, a closed one wears a teak lid. */
function tempayan(mats: BatikMats, dye: number, isOpen: boolean) {
  const { clay, gold, darkTeak } = mats;
  const group = new THREE.Group();
  const body = place(new THREE.SphereGeometry(0.17, 22, 16), clay, 0, 0.16, 0);
  body.scale.y = 0.95;
  group.add(body, place(new THREE.CylinderGeometry(0.12, 0.14, 0.06, 22), clay, 0, 0.32, 0));
  if (isOpen) {
    group.add(place(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 22), new THREE.MeshStandardMaterial({ color: dye, roughness: 0.15 }), 0, 0.345, 0));
    const ring = place(new THREE.TorusGeometry(0.125, 0.012, 8, 28), gold, 0, 0.352, 0);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  } else {
    group.add(place(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 22), darkTeak, 0, 0.365, 0));
    group.add(place(new THREE.SphereGeometry(0.025, 10, 8), darkTeak, 0, 0.39, 0));
  }
  return group;
}

/**
 * Step 6 · image and range: the order cloth leans on a low easel, gold threads run from every dot
 * along its row to the hem, and beside it stand three dye jars. Only the jars of rows that carry a
 * dot are opened: f[A] = ran f = {n, m}; the soga jar stays shut, so the range is smaller than B.
 */
export function makeDyeJars(mats: BatikMats) {
  const { teak, wax, ribbonGold, gold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(CLOTH_W + 0.2, 0.05, 0.36), teak, -0.45, 0.025, 0));
  const sheet = new THREE.Group();
  sheet.add(moriSheet(mats), ...map(VALUES, (j, i) => waxDot(wax, i, j)));
  const left = -CLOTH_W / 2;
  forEach(VALUES, (j, i) => {
    const at = cellAt(i, j);
    const len = at.x - left;
    const thread = place(new THREE.CylinderGeometry(0.007, 0.007, len, 6), ribbonGold, left + len / 2, at.y, 0.02);
    thread.rotation.z = Math.PI / 2;
    sheet.add(thread);
  });
  forEach(HIT, (j) => sheet.add(place(new THREE.SphereGeometry(0.032, 12, 8), gold, left - 0.04, cellAt(0, j).y, 0.02)));
  sheet.position.set(-0.45, SHEET_Y, 0);
  sheet.rotation.x = -0.16;
  group.add(sheet);
  forEach(DYES, (dye, j) => {
    const jar = tempayan(mats, dye, includes(HIT, j));
    jar.position.set(0.5, 0, (j - (GRID.rows - 1) / 2) * 0.38);
    group.add(jar);
  });
  return group;
}
