import * as THREE from "three";
import { map } from "lodash-es";
import { makeScreenLabel } from "./zig-three-fit";
import { addBench, makeTray } from "./rational-bench-props";
import { GLASS_HEIGHT, makeGlass, type GlassParts } from "./rational-glass";
import { TRAY_LENGTH, TRAY_TAG_Z, benchLayout, type BenchLayout } from "./rational-bench-layout";
import { teaNumber } from "./rational-tea";
import { addAll } from "@/lib/three-add";
import type { RationalPair } from "./rational-math";
import type { BenchSpot, BenchTray } from "./rational-bench-layout";

/** What the stage shows: the glasses in order, each glass's tag, and each tray's tag (in tray order, weakest first). */
export interface BenchSpecification {
  readonly glasses: RationalPair[];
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
  readonly materials: THREE.MeshStandardMaterial[];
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
const TAG_Y = GLASS_HEIGHT + 0.2;
const glassTag = (text: string) => makeScreenLabel(text, "#fbf3e2", "#3b2414");
const trayTag = (text: string) => makeScreenLabel(text, "#5e3a20", "#fbe9c4");

/** Builds Nek Saniah's bench: the table on the garden terrace, the trays (hidden until grouping) and the glasses. */
export function buildBenchScene(scene: THREE.Scene, root: THREE.Group, specification: BenchSpecification): BenchRig {
  const layout = benchLayout(specification.glasses);
  const halfDepth = TRAY_LENGTH / 2 + 0.6;
  addBench(scene, root, layout.halfWidth + 0.2, halfDepth);
  const createTray = ({ x }: BenchTray, index: number): TrayRig => {
    const tray = makeTray(TRAY_LENGTH);
    tray.group.position.set(x, 0, 0);
    tray.group.visible = false;
    const label = trayTag(specification.trayTags[index] ?? "");
    label.position.set(x, 0.05, TRAY_TAG_Z);
    label.visible = false;
    addAll(root, tray.group, label);
    return { group: tray.group, materials: tray.materials, label, shown: 0 };
  };

  const trays = map(layout.trays, createTray);
  const createGlass = ({ pair, home }: BenchSpot, index: number): GlassRig => {
    const parts = makeGlass(teaNumber(pair), index);
    parts.group.position.set(home.x, 0, home.z);
    const label = glassTag(specification.glassTags[index] ?? "");
    label.position.set(0, TAG_Y, 0);
    addAll(parts.group, label);
    addAll(root, parts.group);
    return { ...parts, label, glow: 0 };
  };

  const glasses = map(layout.spots, createGlass);

  const halfWidth = layout.halfWidth;
  const bounds = new THREE.Box3(
    new THREE.Vector3(-halfWidth, 0, -TRAY_LENGTH / 2 - 0.05),
    new THREE.Vector3(halfWidth, TAG_Y, TRAY_TAG_Z)
  );
  const labels = [...map(glasses, "label"), ...map(trays, "label")];
  return { layout, glasses, trays, labels, bounds };
}
