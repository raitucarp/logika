import * as THREE from "three";
import { map } from "lodash-es";
import { makeScreenLabel } from "./zig-three-fit";
import { GLASS_H, addBench, makeGlass, makeTray, type GlassParts } from "./rat-bench-props";
import { TRAY_LEN, TRAY_TAG_Z, benchLayout, type BenchLayout } from "./rat-bench-layout";
import { teaNum } from "./rat-tea";
import { addAll } from "@/lib/three-add";
import type { RatPair } from "./rat-math";

/** What the stage shows: the glasses in order, each glass's tag, and each tray's tag (in tray order, weakest first). */
export interface BenchSpec {
  readonly glasses: RatPair[];
  readonly glassTags: string[];
  readonly trayTags: string[];
}

export interface GlassRig extends GlassParts {
  readonly label: THREE.Sprite;
  /** Eased highlight of the ring, 0 → 1. */
  glow: number;
}

export interface TrayRig {
  readonly group: THREE.Group;
  readonly mats: THREE.MeshStandardMaterial[];
  readonly label: THREE.Sprite;
  /** Eased presence of the tray, 0 → 1. */
  shown: number;
}

export interface BenchRig {
  readonly layout: BenchLayout;
  readonly glasses: GlassRig[];
  readonly trays: TrayRig[];
  readonly labels: THREE.Sprite[];
  /** Box (root frame) round everything that must stay in view: every glass spot, both layouts, the tray tags. */
  readonly bounds: THREE.Box3;
}

/** Height of a glass's tag above the table. */
const TAG_Y = GLASS_H + 0.2;
const glassTag = (text: string) => makeScreenLabel(text, "#fbf3e2", "#3b2414");
const trayTag = (text: string) => makeScreenLabel(text, "#5e3a20", "#fbe9c4");

/** Builds Nek Saniah's bench: the table on the garden terrace, the trays (hidden until grouping) and the glasses. */
export function buildBenchScene(scene: THREE.Scene, root: THREE.Group, spec: BenchSpec): BenchRig {
  const layout = benchLayout(spec.glasses);
  const halfD = TRAY_LEN / 2 + 0.6;
  addBench(scene, root, layout.halfW + 0.2, halfD);

  const trays = map(layout.trays, ({ x }, c): TrayRig => {
    const tray = makeTray(TRAY_LEN);
    tray.group.position.set(x, 0, 0);
    tray.group.visible = false;
    const label = trayTag(spec.trayTags[c] ?? "");
    label.position.set(x, 0.05, TRAY_TAG_Z);
    label.visible = false;
    addAll(root, tray.group, label);
    return { group: tray.group, mats: tray.mats, label, shown: 0 };
  });

  const glasses = map(layout.spots, ({ pair, home }, i): GlassRig => {
    const parts = makeGlass(teaNum(pair), i);
    parts.group.position.set(home.x, 0, home.z);
    const label = glassTag(spec.glassTags[i] ?? "");
    label.position.set(0, TAG_Y, 0);
    addAll(parts.group, label);
    addAll(root, parts.group);
    return { ...parts, label, glow: 0 };
  });

  const hx = layout.halfW;
  const bounds = new THREE.Box3(new THREE.Vector3(-hx, 0, -TRAY_LEN / 2 - 0.05), new THREE.Vector3(hx, TAG_Y, TRAY_TAG_Z));
  const labels = [...map(glasses, "label"), ...map(trays, "label")];
  return { layout, glasses, trays, labels, bounds };
}
