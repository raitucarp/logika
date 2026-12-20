import * as THREE from "three";
import { find, forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { hitBox, mesh, standard, type SasKey } from "./cauchy-sasando-props";

/** The bamboo scale stands at x = SCALE.x; values in view run from SCALE.y0 (bottom) to SCALE.y1 (top). */
export const SCALE = { x: 0.8, y0: 0.24, y1: 2.0, width: 0.13 };
const TICKS = 34;

/** The part of the number line in view: its centre and half its height. */
export interface SasWindow {
  readonly mid: number;
  readonly half: number;
}

export const yOf = ({ mid, half }: SasWindow, number: number) =>
  SCALE.y0 + ((number - (mid - half)) / (2 * half)) * (SCALE.y1 - SCALE.y0);
/** Height of a share t of the view (0 bottom, 1 top). */
export const yAt = (share: number) => SCALE.y0 + share * (SCALE.y1 - SCALE.y0);

export interface ScaleRig {
  readonly ticks: THREE.Mesh[];
  readonly upper: THREE.Group;
  readonly lower: THREE.Group;
  readonly midpoint: THREE.Group;
  readonly leastUpperBound: THREE.Mesh;
  readonly glow: Record<"upper" | "lower" | "midpoint" | "leastUpperBound", THREE.MeshStandardMaterial[]>;
  readonly midpointMaterial: THREE.MeshStandardMaterial;
  readonly targets: THREE.Mesh[];
  readonly group: THREE.Group;
}

/** A pointer: a wedge on the scale's right edge pointing left at its value, with a hairline across the scale. */
function pointer(color: number, key: SasKey) {
  const material = standard(color, { emissive: 0x000000, roughness: 0.4 });
  const wedge = mesh(new THREE.ConeGeometry(0.07, 0.16, 3), material, SCALE.width / 2 + 0.1, 0, 0.03);
  wedge.rotation.z = Math.PI / 2;
  const hair = mesh(new THREE.BoxGeometry(SCALE.width + 0.04, 0.008, 0.01), material, 0, 0, 0.03);
  const hit = hitBox(0.3, 0.16, 0.12, key);
  hit.position.x = SCALE.width / 2 + 0.08;
  return { group: addAll(new THREE.Group(), wedge, hair, hit), material, hit };
}

/**
 * The bamboo scale beside the sasando: a slat with a pool of ticks (placed each frame for the part in view), f's
 * coral pointer, g's teal pointer, the gold diamond of the midpoint a_n, and a gold band at sup S.
 */
export function makeScale(): ScaleRig {
  const slat = mesh(
    new THREE.BoxGeometry(SCALE.width, SCALE.y1 - SCALE.y0 + 0.2, 0.04),
    standard(0xe2c27a, { roughness: 0.55 }),
    0,
    (SCALE.y0 + SCALE.y1) / 2,
    0
  );
  const foot = mesh(new THREE.BoxGeometry(0.4, 0.06, 0.3), standard(0x6b4226), 0, 0.03, 0);
  const post = mesh(new THREE.BoxGeometry(0.05, SCALE.y0 - 0.1, 0.05), standard(0x6b4226), 0, (SCALE.y0 - 0.04) / 2, 0);
  const ink = standard(0x3b2414);
  const createTick = () => mesh(new THREE.BoxGeometry(1, 0.006, 0.006), ink, 0, 0, 0.024);
  const ticks = map(range(TICKS), createTick);
  const upperPointer = pointer(0xe06a4f, "upper");
  const lowerPointer = pointer(0x2a9d8f, "lower");
  const midpointMaterial = standard(0xe2b23c, { emissive: 0x000000, roughness: 0.35, transparent: true });
  const diamond = mesh(new THREE.OctahedronGeometry(0.055), midpointMaterial, -SCALE.width / 2 - 0.08, 0, 0.03);
  const midpointLine = mesh(new THREE.BoxGeometry(SCALE.width + 0.02, 0.006, 0.01), midpointMaterial, 0, 0, 0.034);
  const midpointHit = hitBox(0.22, 0.14, 0.12, "midpoint");
  midpointHit.position.x = -SCALE.width / 2 - 0.08;
  const otherGroup = addAll(new THREE.Group(), diamond, midpointLine, midpointHit);
  const leastUpperBoundMaterial = standard(0xf2c14e, {
    transparent: true,
    opacity: 0.55,
    emissive: 0x7a4a10,
    emissiveIntensity: 0.4,
    depthWrite: false,
  });
  const leastUpperBound = mesh(new THREE.BoxGeometry(SCALE.width + 0.12, 0.018, 0.05), leastUpperBoundMaterial);
  leastUpperBound.userData.key = "leastUpperBound";
  const group = addAll(
    new THREE.Group(),
    slat,
    foot,
    post,
    ...ticks,
    upperPointer.group,
    lowerPointer.group,
    otherGroup,
    leastUpperBound
  );
  group.position.x = SCALE.x;
  return {
    ticks,
    upper: upperPointer.group,
    lower: lowerPointer.group,
    midpoint: otherGroup,
    leastUpperBound,
    midpointMaterial,
    group,
    glow: {
      upper: [upperPointer.material],
      lower: [lowerPointer.material],
      midpoint: [midpointMaterial],
      leastUpperBound: [leastUpperBoundMaterial],
    },
    targets: [upperPointer.hit, lowerPointer.hit, midpointHit, leastUpperBound],
  };
}

/** The tick spacing for a view of height `span`: 1, 2 or 5 times a power of ten, at most about 30 ticks. */
export function tickStep(span: number) {
  const base = 10 ** Math.floor(Math.log10(span / 30));
  const isCoarseEnough = (spacing: number) => span / spacing <= 30;
  return find([base, 2 * base, 5 * base], isCoarseEnough) ?? 10 * base;
}

/** Puts the pool of ticks on the multiples of the tick step in view; every fifth is longer. */
export function placeTicks(rig: ScaleRig, window: SasWindow) {
  const step = tickStep(2 * window.half);
  const first = Math.ceil((window.mid - window.half) / step);
  const placeTick = (tick: THREE.Mesh, index: number) => {
    const tickNumber = first + index;
    const y = yOf(window, tickNumber * step);
    tick.visible = y <= SCALE.y1 + 0.08;
    tick.position.y = y;
    tick.scale.x = tickNumber % 5 === 0 ? SCALE.width * 0.85 : SCALE.width * 0.45;
    tick.position.x = -SCALE.width / 2 + tick.scale.x / 2;
  };
  forEach(rig.ticks, placeTick);
}
