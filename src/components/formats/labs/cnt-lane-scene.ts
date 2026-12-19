import * as THREE from "three";
import { concat, filter, flatMap, forEach, map, range } from "lodash-es";
import { mesh, makeFigure } from "./red-bank-props";
import { makeScreenLabel } from "./zig-three-fit";
import { GAP, LABEL_Z, LANE_Z, RIBBONS, houseX, makeHouse, makeRibbon, type HouseParts } from "./cnt-lane-props";

export interface RibbonRig {
  readonly from: number;
  readonly to: number;
  readonly mesh: THREE.Mesh;
  readonly mat: THREE.MeshStandardMaterial;
}

export interface LaneRig {
  readonly houses: (HouseParts & { x: number; s: number })[];
  readonly ribbons: RibbonRig[];
  readonly jali: THREE.Group;
  /** Where Bang Jali waits before his round, and where he is now. */
  readonly homeX: number;
  jaliX: number;
  /** One tag per door, shown over Bang Jali while he stands at it. */
  readonly tags: THREE.Sprite[];
  /** Every screen label (house marks and Bang Jali's tags), sized in CSS pixels each frame. */
  readonly labels: THREE.Sprite[];
  /** Box (in the kampung's own frame) holding houses, ribbons, figures and labels: what the camera must show. */
  readonly bounds: THREE.Box3;
  lastTour: number;
  startAt: number;
}

/** Sunlight, the sandy ground, the brick lane, the lake of Setu Babakan behind the houses, and a few trees. */
function addKampung(scene: THREE.Scene, root: THREE.Group, width: number) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x9a7a55, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.5);
  sun.position.set(2, 5, 4);
  scene.add(sun);
  const w = width + 3;
  root.add(mesh(new THREE.BoxGeometry(w, 0.08, 3.4), new THREE.MeshStandardMaterial({ color: 0xe2c99a, roughness: 0.95 }), 0, -0.04, 0.2));
  root.add(mesh(new THREE.BoxGeometry(w, 0.02, 0.5), new THREE.MeshStandardMaterial({ color: 0xc98b5e, roughness: 0.85 }), 0, 0.01, LANE_Z));
  root.add(mesh(new THREE.BoxGeometry(w, 0.02, 0.9), new THREE.MeshStandardMaterial({ color: 0x7fb6c4, roughness: 0.2, metalness: 0.1 }), 0, -0.01, -1.55));
  const leaf = new THREE.MeshStandardMaterial({ color: 0x4f8a45, roughness: 0.8 });
  const trunk = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.8 });
  forEach(range(-2, 3), (k) => {
    const x = k * (w / 5) + 0.3;
    root.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 6), trunk, x, 0.25, -0.9));
    root.add(mesh(new THREE.SphereGeometry(0.26, 10, 8), leaf, x, 0.62, -0.9));
  });
}

/** Bang Jali the jawara: black pangsi, a red sash, a peci, and the gold scroll of the list nobody holds. */
function makeJali() {
  const g = makeFigure(0x1f1f24, 0x111111);
  g.add(mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 16), new THREE.MeshStandardMaterial({ color: 0xc2412b }), 0, 0.3, 0).rotateX(Math.PI / 2));
  const scroll = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), new THREE.MeshStandardMaterial({ color: 0xf2c14e, emissive: 0x8a5a10, emissiveIntensity: 0.4 }), 0.14, 0.42, 0.06);
  scroll.rotation.x = 0.9;
  g.add(scroll);
  return g;
}

/**
 * Builds the kampung lane: n houses, every possible ribbon x → y (shown when y is on the list of x), Mpok
 * Romlah at the lane's left end with the collected lists, Babe Sanip at its right end, and Bang Jali waiting
 * by Mpok Romlah. `marks` are the houses' short marks; `tags` the text over Bang Jali at each door.
 */
export function buildLaneScene(scene: THREE.Scene, root: THREE.Group, n: number, marks: string[], tags: string[]): LaneRig {
  const width = n * GAP;
  addKampung(scene, root, width);
  const houses = map(range(n), (i) => {
    const h = makeHouse(i);
    const x = houseX(n, i);
    h.group.position.set(x, 0, 0);
    root.add(h.group);
    return { ...h, x, s: 0 };
  });
  const ribbons = flatMap(range(n), (from) =>
    map(filter(range(n), (to) => to !== from), (to): RibbonRig => {
      const r = makeRibbon(houseX(n, from), houseX(n, to), RIBBONS[from % RIBBONS.length]);
      root.add(r.mesh);
      return { from, to, mesh: r.mesh, mat: r.mat };
    })
  );
  const homeX = -width / 2 - 0.35;
  const romlah = makeFigure(0x2f8f6a, 0xf2e6c8);
  romlah.position.set(-width / 2 - 0.85, 0, LANE_Z - 0.1);
  romlah.rotation.y = 0.5;
  const sanip = makeFigure(0x3a3a3a, 0x111111);
  sanip.position.set(width / 2 + 0.55, 0, LANE_Z - 0.1);
  sanip.rotation.y = -0.5;
  const jali = makeJali();
  jali.position.set(homeX, 0, LANE_Z);
  root.add(romlah, sanip, jali);

  const houseLabels = map(range(n), (i) => {
    const s = makeScreenLabel(marks[i] ?? "", "#5b3a22", "#fbefd6");
    s.position.set(houseX(n, i), 0.06, LABEL_Z);
    root.add(s);
    return s;
  });
  const jaliTags = map(range(n), (i) => {
    const s = makeScreenLabel(tags[i] ?? "", "#c2412b");
    s.position.set(0, 1.0, 0);
    s.visible = false;
    jali.add(s);
    return s;
  });
  const peak = 0.98 + 0.35 + (n - 1) * GAP * 0.16;
  const bounds = new THREE.Box3(new THREE.Vector3(-width / 2 - 1.1, -0.45, -1.1), new THREE.Vector3(width / 2 + 0.8, peak + 0.1, LABEL_Z + 0.1));
  return { houses, ribbons, jali, homeX, jaliX: homeX, tags: jaliTags, labels: concat(houseLabels, jaliTags), bounds, lastTour: 0, startAt: 0 };
}
