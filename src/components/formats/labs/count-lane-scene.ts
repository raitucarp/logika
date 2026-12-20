import * as THREE from "three";
import { concat, filter, flatMap, map, range } from "lodash-es";
import { mesh, makeFigure } from "./red-bank-props";
import { makeScreenLabel } from "./zig-three-fit";
import { GAP, LABEL_Z, LANE_Z, RIBBONS, houseX, makeHouse, type HouseParts } from "./count-lane-props";
import { makeRibbon } from "./count-lane-ribbon";
import { addKampung } from "./count-lane-scene-helpers";

export interface RibbonRig {
  readonly from: number;
  readonly to: number;
  readonly mesh: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
}

export interface LaneRig {
  readonly houses: (HouseParts & { x: number; flagScale: number })[];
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

/** Bang Jali the jawara: black pangsi, a red sash, a peci, and the gold scroll of the list nobody holds. */
function makeJali() {
  const group = makeFigure(0x1f1f24, 0x111111);
  group.add(
    mesh(
      new THREE.TorusGeometry(0.1, 0.022, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0xc2412b }),
      0,
      0.3,
      0
    ).rotateX(Math.PI / 2)
  );
  const scroll = mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: 0xf2c14e, emissive: 0x8a5a10, emissiveIntensity: 0.4 }),
    0.14,
    0.42,
    0.06
  );
  scroll.rotation.x = 0.9;
  group.add(scroll);
  return group;
}

/**
 * Builds the kampung lane: n houses, every possible ribbon x → y (shown when y is on the list of x), Mpok
 * Romlah at the lane's left end with the collected lists, Babe Sanip at its right end, and Bang Jali waiting
 * by Mpok Romlah. `marks` are the houses' short marks; `tags` the text over Bang Jali at each door.
 */
export function buildLaneScene(
  scene: THREE.Scene,
  root: THREE.Group,
  houseCount: number,
  marks: string[],
  tags: string[]
): LaneRig {
  const width = houseCount * GAP;
  addKampung(scene, root, width);
  const createHouse = (index: number) => {
    const parts = makeHouse(index);
    const x = houseX(houseCount, index);
    parts.group.position.set(x, 0, 0);
    root.add(parts.group);
    return { ...parts, x, flagScale: 0 };
  };
  const houses = map(range(houseCount), createHouse);
  const createRibbon = (from: number) => {
    const isNotFrom = (to: number) => to !== from;
    const placeRibbon = (to: number): RibbonRig => {
      const ribbon = makeRibbon(houseX(houseCount, from), houseX(houseCount, to), RIBBONS[from % RIBBONS.length]);
      root.add(ribbon.mesh);
      return { from, to, mesh: ribbon.mesh, material: ribbon.material };
    };
    return map(filter(range(houseCount), isNotFrom), placeRibbon);
  };
  const ribbons = flatMap(range(houseCount), createRibbon);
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
  const createHouseLabel = (index: number) => {
    const sprite = makeScreenLabel(marks[index] ?? "", "#5b3a22", "#fbefd6");
    sprite.position.set(houseX(houseCount, index), 0.06, LABEL_Z);
    root.add(sprite);
    return sprite;
  };

  const houseLabels = map(range(houseCount), createHouseLabel);
  const createJaliTag = (index: number) => {
    const sprite = makeScreenLabel(tags[index] ?? "", "#c2412b");
    sprite.position.set(0, 1.0, 0);
    sprite.visible = false;
    jali.add(sprite);
    return sprite;
  };
  const jaliTags = map(range(houseCount), createJaliTag);
  const peak = 0.98 + 0.35 + (houseCount - 1) * GAP * 0.16;
  const bounds = new THREE.Box3(
    new THREE.Vector3(-width / 2 - 1.1, -0.45, -1.1),
    new THREE.Vector3(width / 2 + 0.8, peak + 0.1, LABEL_Z + 0.1)
  );
  return {
    houses,
    ribbons,
    jali,
    homeX,
    jaliX: homeX,
    tags: jaliTags,
    labels: concat(houseLabels, jaliTags),
    bounds,
    lastTour: 0,
    startAt: 0,
  };
}
