import * as THREE from "three";
import { compact, flatMap, forEach, map, take } from "lodash-es";
import { makeScreenLabel } from "./zig-three-fit";
import { makeDiner, makeServer } from "./equ-feast-figures";
import { CORAL, GOLD, makeBowl, makeDulang, makePlate, makeRing, makeStack, type BowlParts } from "./equ-feast-props";
import { addYard } from "./equ-feast-yard";
import { circleRadius, circleSeats, spiralSeats, stackSpot, type Seat } from "./equ-feast-layout";
import { addAll } from "@/lib/three-add";

/** What the stage seats: a closed circle and a nampan of kobokan, or the endless spiral (labelled guests first). */
export interface FeastSpec {
  readonly isEndless: boolean;
  /** Diners drawn (for the spiral, the labelled ones and the fading ones after them). */
  readonly diners: number;
  /** Kobokan on Inaq Sinah's nampan (finite); the endless basket never empties. */
  readonly plates: number;
  /** Label of each labelled diner before and after the kobokan is set (the same text twice in a closed circle). */
  readonly before: string[];
  readonly after: string[];
}

export interface DinerRig {
  readonly seat: Seat;
  readonly shirt: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
  readonly bowl: BowlParts;
  /** Label before / after the kobokan (null for the fading guests). */
  readonly label: THREE.Sprite | null;
  readonly done: THREE.Sprite | null;
  readonly pick: THREE.Mesh;
  readonly lack: THREE.Mesh;
  /** Eased size of the set kobokan, 0 → 1. */
  s: number;
}

export interface FeastRig {
  readonly spec: FeastSpec;
  readonly diners: DinerRig[];
  readonly server: ReturnType<typeof makeServer>;
  readonly stack: ReturnType<typeof makeStack>;
  /** A ring round the nampan, lit when kobokan are left over. */
  readonly stackRing: THREE.Mesh;
  readonly labels: THREE.Sprite[];
  /** Box (root frame) round everything that must stay in view: labelled diners, their labels, trays and stack. */
  readonly bounds: THREE.Box3;
  /** Kobokan already set down on Inaq Sinah's walk, and when the last one was. */
  shown: number;
  lastLay: number;
  /** Inaq Sinah's eased polar position. */
  ang: number;
  rad: number;
}

const LABEL_Y = 0.84;
/** The three dulang of the begawe stand in a triangle, one pointing to the front. */
const FRONT_ANGLE = Math.PI / 2;
const label = (text: string) => makeScreenLabel(text, "#fbf3e2", "#3b2414");
/** Far guests of the spiral fade to this opacity. */
const fadeOf = (i: number, labelled: number) => (i < labelled ? 1 : Math.max(0.12, 0.7 - (i - labelled) * 0.03));

/** Builds the begibung: the yard and mat, three dulang, the diners with their plates, the (hidden) kobokan, Inaq Sinah and her nampan. */
export function buildFeastScene(scene: THREE.Scene, root: THREE.Group, spec: FeastSpec): FeastRig {
  const seats = spec.isEndless ? spiralSeats(spec.diners) : circleSeats(spec.diners);
  const labelled = spec.before.length;
  addYard(scene, root, spec.isEndless ? 3.4 : circleRadius(spec.diners) + 0.75);
  addAll(root, ...map([0, 1, 2], (k) => makeDulang(0.44 * Math.cos(FRONT_ANGLE + (k * 2 * Math.PI) / 3), 0.44 * Math.sin(FRONT_ANGLE + (k * 2 * Math.PI) / 3))));

  const diners = map(seats, (seat, i): DinerRig => {
    const d = makeDiner(i, fadeOf(i, labelled));
    d.group.position.set(seat.x, 0, seat.z);
    d.group.rotation.y = seat.facing;
    d.hit.userData.key = i;
    const bowl = makeBowl(seat.bowl.x, seat.bowl.z, seat.x, seat.z);
    bowl.group.scale.setScalar(0.001);
    const pick = makeRing(GOLD, 0.25);
    const lack = makeRing(CORAL, 0.21);
    pick.position.set(seat.x, 0.015, seat.z);
    lack.position.set(seat.x, 0.02, seat.z);
    const [lb, dn] = i < labelled ? [label(spec.before[i]), label(spec.after[i])] : [null, null];
    forEach(compact([lb, dn]), ({ position }) => position.set(seat.x, LABEL_Y, seat.z));
    if (dn) dn.visible = false;
    root.add(d.group, ...makePlate(seat.plate.x, seat.plate.z, fadeOf(i, labelled)), bowl.group, pick, lack, ...compact([lb, dn]));
    return { seat, shirt: d.shirt, hit: d.hit, bowl, label: lb, done: dn, pick, lack, s: 0 };
  });

  const spot = stackSpot(spec.isEndless, spec.diners);
  const stack = makeStack(spot.x, spot.z, spec.isEndless ? 7 : spec.plates, spec.isEndless);
  const stackRing = makeRing(CORAL, 0.3);
  stackRing.position.set(spot.x, 0.015, spot.z);
  const server = makeServer();
  server.group.position.set(spot.x + 0.35, 0, spot.z);
  root.add(stack.group, stackRing, server.group);

  const points = flatMap(take(seats, labelled || seats.length), ({ x, z }) => [
    new THREE.Vector3(x - 0.22, 0, z - 0.22),
    new THREE.Vector3(x + 0.22, LABEL_Y, z + 0.22),
  ]);
  const bounds = new THREE.Box3().setFromPoints([...points, new THREE.Vector3(spot.x - 0.4, 0, spot.z + 0.25), new THREE.Vector3(spot.x + 0.5, 0.9, spot.z)]);
  const labels = flatMap(diners, ({ label, done }) => compact([label, done]));
  const start = Math.atan2(spot.z, spot.x + 0.35);
  return { spec, diners, server, stack, stackRing, labels, bounds, shown: 0, lastLay: 0, ang: start, rad: Math.hypot(spot.x + 0.35, spot.z) };
}
