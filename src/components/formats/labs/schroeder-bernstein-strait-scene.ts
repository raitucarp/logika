import * as THREE from "three";
import { filter, flatMap, map, min } from "lodash-es";
import { addStrait } from "./schroeder-bernstein-strait-land";
import { moreSpot, type StraitLayout, type StraitSide } from "./schroeder-bernstein-strait-layout";
import {
  FLEET,
  makeBerth,
  makeBuoy,
  makeKoraKora,
  makeRouteLine,
  plankMaterial,
} from "./schroeder-bernstein-strait-props";
import { makeScreenLabel } from "./zig-three-fit";
import type { SchroederBernsteinBerthState } from "./schroeder-bernstein-plan";
import { addAll } from "@/lib/three-add";
import type { StraitBerthSpot, StraitBoatPlan } from "./schroeder-bernstein-strait-layout";
import type { Side } from "./schroeder-bernstein-strait-scene-types";
import {
  createIslandLabel,
  isNotBeyond,
  LABEL_BACKGROUND,
  other,
  pointAt,
} from "./schroeder-bernstein-strait-scene-helpers";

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
  progress: number;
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

/** Builds the strait: both harbours' berths with labels, both fleets at home, their routes, the marks, Om Yusuf and his star. */
export function buildStraitScene(
  scene: THREE.Scene,
  root: THREE.Group,
  layout: StraitLayout,
  states: Record<string, SchroederBernsteinBerthState>,
  words: StraitWords
): StraitRig {
  const mistXValues = map(filter(layout.berths, "isBeyond"), "x");
  const land = addStrait(
    scene,
    root,
    layout.left,
    layout.right,
    mistXValues.length > 0 ? (min(mistXValues) ?? 0) - 0.4 : null
  );
  const createBerth = ({ isBeyond, x, z, side, slot, name, labelZ }: StraitBerthSpot): StraitBerthRig => {
    const plank = plankMaterial();
    plank.transparent = isBeyond;
    plank.opacity = isBeyond ? 0.45 : 1;
    const parts = makeBerth(plank);
    parts.group.position.set(x, 0, z);
    const key = berthKey(side, slot);
    parts.hit.userData.key = key;
    const label = makeScreenLabel(name, isBeyond ? LABEL_BACKGROUND.mist : LABEL_BACKGROUND[side]);
    label.position.set(x, 0.14, labelZ);
    root.add(parts.group, label);
    return { key, plank, hit: parts.hit, label };
  };

  const berths = map(layout.berths, createBerth);
  const createBoat = ({ side, home, target }: StraitBoatPlan, index: number): StraitBoatRig => {
    const group = makeKoraKora(side);
    const from = pointAt(home.x, 0, home.moorZ);
    const route = makeRouteLine(
      from,
      pointAt(target.x, 0, target.moorZ),
      side === "ternate" ? 0.28 : -0.28,
      FLEET[side].hull
    );
    group.position.copy(from);
    root.add(group, route.line);
    return { group, curve: route.curve, line: route.line, delay: (index % 8) * 0.12, progress: 0 };
  };

  const boats = map(layout.boats, createBoat);
  const createBerthMark = ({ side, slot, x, moorZ }: StraitBerthSpot) => {
    const state = states[berthKey(side, slot)];
    if (state !== "empty" && state !== "beyond") return [];
    const mark = state === "empty" ? makeBuoy() : makeKoraKora(other(side), true);
    mark.position.set(x, 0, moorZ);
    mark.scale.setScalar(0.001);
    root.add(mark);
    return [mark];
  };

  const marks = flatMap(filter(layout.berths, isNotBeyond), createBerthMark);
  const createMoreLabel = (side: Side) => {
    if (layout.more[side] < 0) return [];
    const at = moreSpot(layout, side);
    const label = makeScreenLabel(words.more, LABEL_BACKGROUND.mist);
    label.position.set(at.x, 0.14, at.z);
    return [label];
  };

  const more = flatMap(["ternate", "tidore"] as const, createMoreLabel);
  const { gamalama, kiematubu, yusufX } = land;
  const named = [
    { text: words.ternate, at: pointAt(gamalama.x, gamalama.height + 0.4, gamalama.z) },
    { text: words.tidore, at: pointAt(kiematubu.x, 0.14, kiematubu.z + kiematubu.radius + 0.35) },
    { text: words.yusuf, at: pointAt(yusufX, 0.14, 0.75) },
  ];
  const islandLabels = map(named, createIslandLabel);
  addAll(root, ...more, ...islandLabels);

  const labels = [...map(berths, "label"), ...more, ...islandLabels];
  const points = [
    ...map(labels, "position"),
    pointAt(gamalama.x - gamalama.radius, 0, gamalama.z - gamalama.radius),
    pointAt(kiematubu.x + kiematubu.radius, kiematubu.height, kiematubu.z),
    pointAt(yusufX - 0.9, 1.8, 0),
    pointAt(layout.right + 0.4, 0.3, 0),
  ];
  const bounds = new THREE.Box3().setFromPoints(points);
  return { berths, boats, marks, star: land.star, labels, bounds, last: 0 };
}
