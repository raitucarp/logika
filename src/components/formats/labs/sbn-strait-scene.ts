import * as THREE from "three";
import { filter, flatMap, map, min } from "lodash-es";
import { addStrait } from "./sbn-strait-land";
import { moreSpot, type StraitLayout, type StraitSide } from "./sbn-strait-layout";
import { FLEET, makeBerth, makeBuoy, makeKoraKora, makeRouteLine, plankMaterial } from "./sbn-strait-props";
import { makeScreenLabel } from "./zig-three-fit";
import type { SbnBerthState } from "./sbn-plan";
import { addAll } from "@/lib/three-add";

export const berthKey = (side: StraitSide, slot: number) => `${side}:${slot}`;

export interface StraitBerthRig {
  key: string;
  plank: THREE.MeshStandardMaterial;
  hit: THREE.Mesh;
  label: THREE.Sprite;
}

export interface StraitBoatRig {
  group: THREE.Group;
  curve: THREE.QuadraticBezierCurve3;
  line: THREE.Line;
  delay: number;
  /** Progress along the crossing, 0 (home) → 1 (moored across). */
  p: number;
}

export interface StraitRig {
  berths: StraitBerthRig[];
  boats: StraitBoatRig[];
  /** Buoys at empty berths and faint boats at berths taken from beyond the view: shown once the fleets have crossed. */
  marks: THREE.Group[];
  star: { group: THREE.Group; gold: THREE.MeshStandardMaterial; halo: THREE.Mesh };
  labels: THREE.Sprite[];
  bounds: THREE.Box3;
  last: number;
}

export interface StraitWords {
  ternate: string;
  tidore: string;
  yusuf: string;
  more: string;
}

const LABEL_BG = { ternate: "#8a2f22", tidore: "#1f5c4e", mist: "#6c7280", island: "#3b2414" };
const other = (side: StraitSide): StraitSide => (side === "ternate" ? "tidore" : "ternate");
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Builds the strait: both harbours' berths with labels, both fleets at home, their routes, the marks, Om Yusuf and his star. */
export function buildStraitScene(scene: THREE.Scene, root: THREE.Group, layout: StraitLayout, states: Record<string, SbnBerthState>, words: StraitWords): StraitRig {
  const mistXs = map(filter(layout.berths, "beyond"), "x");
  const land = addStrait(scene, root, layout.left, layout.right, mistXs.length > 0 ? (min(mistXs) ?? 0) - 0.4 : null);

  const berths = map(layout.berths, (b): StraitBerthRig => {
    const plank = plankMaterial();
    plank.transparent = b.beyond;
    plank.opacity = b.beyond ? 0.45 : 1;
    const parts = makeBerth(plank);
    parts.group.position.set(b.x, 0, b.z);
    const key = berthKey(b.side, b.slot);
    parts.hit.userData.key = key;
    const label = makeScreenLabel(b.name, b.beyond ? LABEL_BG.mist : LABEL_BG[b.side]);
    label.position.set(b.x, 0.14, b.labelZ);
    root.add(parts.group, label);
    return { key, plank, hit: parts.hit, label };
  });

  const boats = map(layout.boats, (plan, i): StraitBoatRig => {
    const group = makeKoraKora(plan.side);
    const from = v3(plan.home.x, 0, plan.home.moorZ);
    const route = makeRouteLine(from, v3(plan.target.x, 0, plan.target.moorZ), plan.side === "ternate" ? 0.28 : -0.28, FLEET[plan.side].hull);
    group.position.copy(from);
    root.add(group, route.line);
    return { group, curve: route.curve, line: route.line, delay: (i % 8) * 0.12, p: 0 };
  });

  const marks = flatMap(filter(layout.berths, (b) => !b.beyond), (b) => {
    const state = states[berthKey(b.side, b.slot)];
    if (state !== "empty" && state !== "beyond") return [];
    const mark = state === "empty" ? makeBuoy() : makeKoraKora(other(b.side), true);
    mark.position.set(b.x, 0, b.moorZ);
    mark.scale.setScalar(0.001);
    root.add(mark);
    return [mark];
  });

  const more = flatMap(["ternate", "tidore"] as StraitSide[], (side) => {
    if (layout.more[side] < 0) return [];
    const at = moreSpot(layout, side);
    const label = makeScreenLabel(words.more, LABEL_BG.mist);
    label.position.set(at.x, 0.14, at.z);
    return [label];
  });
  const { gamalama: g, kiematubu: k, yusufX } = land;
  const named = [
    { text: words.ternate, at: v3(g.x, g.h + 0.4, g.z) },
    { text: words.tidore, at: v3(k.x, 0.14, k.z + k.r + 0.35) },
    { text: words.yusuf, at: v3(yusufX, 0.14, 0.75) },
  ];
  const islandLabels = map(named, (n) => {
    const label = makeScreenLabel(n.text, LABEL_BG.island);
    label.position.copy(n.at);
    return label;
  });
  addAll(root, ...more, ...islandLabels);

  const labels = [...map(berths, "label"), ...more, ...islandLabels];
  const points = [...map(labels, "position"), v3(g.x - g.r, 0, g.z - g.r), v3(k.x + k.r, k.h, k.z), v3(yusufX - 0.9, 1.8, 0), v3(layout.right + 0.4, 0.3, 0)];
  const bounds = new THREE.Box3().setFromPoints(points);
  return { berths, boats, marks, star: land.star, labels, bounds, last: 0 };
}
