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
  readonly key: string;
  readonly plank: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
  readonly label: THREE.Sprite;
}

export interface StraitBoatRig {
  readonly group: THREE.Group;
  readonly curve: THREE.QuadraticBezierCurve3;
  readonly line: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  readonly delay: number;
  /** Progress along the crossing, 0 (home) → 1 (moored across). */
  p: number;
}

export interface StraitRig {
  readonly berths: StraitBerthRig[];
  readonly boats: StraitBoatRig[];
  /** Buoys at empty berths and faint boats at berths taken from beyond the view: shown once the fleets have crossed. */
  readonly marks: THREE.Group[];
  readonly star: { group: THREE.Group; gold: THREE.MeshStandardMaterial; halo: THREE.Mesh };
  readonly labels: THREE.Sprite[];
  readonly bounds: THREE.Box3;
  last: number;
}

export interface StraitWords {
  readonly ternate: string;
  readonly tidore: string;
  readonly yusuf: string;
  readonly more: string;
}

const LABEL_BG = { ternate: "#8a2f22", tidore: "#1f5c4e", mist: "#6c7280", island: "#3b2414" };
const other = (side: StraitSide): StraitSide => (side === "ternate" ? "tidore" : "ternate");
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Builds the strait: both harbours' berths with labels, both fleets at home, their routes, the marks, Om Yusuf and his star. */
export function buildStraitScene(scene: THREE.Scene, root: THREE.Group, layout: StraitLayout, states: Record<string, SbnBerthState>, words: StraitWords): StraitRig {
  const mistXs = map(filter(layout.berths, "isBeyond"), "x");
  const land = addStrait(scene, root, layout.left, layout.right, mistXs.length > 0 ? (min(mistXs) ?? 0) - 0.4 : null);

  const berths = map(layout.berths, ({ isBeyond, x, z, side, slot, name, labelZ }): StraitBerthRig => {
    const plank = plankMaterial();
    plank.transparent = isBeyond;
    plank.opacity = isBeyond ? 0.45 : 1;
    const parts = makeBerth(plank);
    parts.group.position.set(x, 0, z);
    const key = berthKey(side, slot);
    parts.hit.userData.key = key;
    const label = makeScreenLabel(name, isBeyond ? LABEL_BG.mist : LABEL_BG[side]);
    label.position.set(x, 0.14, labelZ);
    root.add(parts.group, label);
    return { key, plank, hit: parts.hit, label };
  });

  const boats = map(layout.boats, ({ side, home, target }, i): StraitBoatRig => {
    const group = makeKoraKora(side);
    const from = v3(home.x, 0, home.moorZ);
    const route = makeRouteLine(from, v3(target.x, 0, target.moorZ), side === "ternate" ? 0.28 : -0.28, FLEET[side].hull);
    group.position.copy(from);
    root.add(group, route.line);
    return { group, curve: route.curve, line: route.line, delay: (i % 8) * 0.12, p: 0 };
  });

  const marks = flatMap(filter(layout.berths, ({ isBeyond }) => !isBeyond), ({ side, slot, x, moorZ }) => {
    const state = states[berthKey(side, slot)];
    if (state !== "empty" && state !== "beyond") return [];
    const mark = state === "empty" ? makeBuoy() : makeKoraKora(other(side), true);
    mark.position.set(x, 0, moorZ);
    mark.scale.setScalar(0.001);
    root.add(mark);
    return [mark];
  });

  const more = flatMap(["ternate", "tidore"] as const, (side) => {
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
  const islandLabels = map(named, ({ text, at }) => {
    const label = makeScreenLabel(text, LABEL_BG.island);
    label.position.copy(at);
    return label;
  });
  addAll(root, ...more, ...islandLabels);

  const labels = [...map(berths, "label"), ...more, ...islandLabels];
  const points = [...map(labels, "position"), v3(g.x - g.r, 0, g.z - g.r), v3(k.x + k.r, k.h, k.z), v3(yusufX - 0.9, 1.8, 0), v3(layout.right + 0.4, 0.3, 0)];
  const bounds = new THREE.Box3().setFromPoints(points);
  return { berths, boats, marks, star: land.star, labels, bounds, last: 0 };
}
