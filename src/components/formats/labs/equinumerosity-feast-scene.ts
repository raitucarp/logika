import * as THREE from "three";
import { compact, flatMap, forEach, map, take } from "lodash-es";
import { makeScreenLabel } from "./zig-three-fit";
import { makeDiner, makeServer } from "./equinumerosity-feast-figures";
import { CORAL, GOLD, makeDulang, makePlate, makeRing } from "./equinumerosity-feast-props";
import { makeBowl, makeStack, type BowlParts } from "./equinumerosity-feast-bowls";
import { addYard } from "./equinumerosity-feast-yard";
import { circleRadius, circleSeats, spiralSeats, stackSpot, type Seat } from "./equinumerosity-feast-layout";
import { addAll } from "@/lib/three-add";

/** What the stage seats: a closed circle and a nampan of kobokan, or the endless spiral (labelled guests first). */
export interface FeastSpecification {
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
  bowlScale: number;
}

export interface FeastRig {
  readonly specification: FeastSpecification;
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
  angle: number;
  radius: number;
}

const LABEL_Y = 0.84;
/** The three dulang of the begawe stand in a triangle, one pointing to the front. */
const FRONT_ANGLE = Math.PI / 2;
const label = (text: string) => makeScreenLabel(text, "#fbf3e2", "#3b2414");
/** Far guests of the spiral fade to this opacity. */
const fadeOf = (index: number, labelled: number) =>
  index < labelled ? 1 : Math.max(0.12, 0.7 - (index - labelled) * 0.03);

const makeDulangTrayIndex = (trayIndex: number) =>
  makeDulang(
    0.44 * Math.cos(FRONT_ANGLE + (trayIndex * 2 * Math.PI) / 3),
    0.44 * Math.sin(FRONT_ANGLE + (trayIndex * 2 * Math.PI) / 3)
  );
const collectDinerLabels = ({ label, done }: DinerRig) => compact([label, done]);

/** Builds the begibung: the yard and mat, three dulang, the diners with their plates, the (hidden) kobokan, Inaq Sinah and her nampan. */
export function buildFeastScene(scene: THREE.Scene, root: THREE.Group, specification: FeastSpecification): FeastRig {
  const seats = specification.isEndless ? spiralSeats(specification.diners) : circleSeats(specification.diners);
  const labelled = specification.before.length;
  addYard(scene, root, specification.isEndless ? 3.4 : circleRadius(specification.diners) + 0.75);
  addAll(root, ...map([0, 1, 2], makeDulangTrayIndex));
  const createDiner = (seat: Seat, index: number): DinerRig => {
    const parts = makeDiner(index, fadeOf(index, labelled));
    parts.group.position.set(seat.x, 0, seat.z);
    parts.group.rotation.y = seat.facing;
    parts.hit.userData.key = index;
    const bowl = makeBowl(seat.bowl.x, seat.bowl.z, seat.x, seat.z);
    bowl.group.scale.setScalar(0.001);
    const pick = makeRing(GOLD, 0.25);
    const lack = makeRing(CORAL, 0.21);
    pick.position.set(seat.x, 0.015, seat.z);
    lack.position.set(seat.x, 0.02, seat.z);
    const [beforeLabel, afterLabel] =
      index < labelled ? [label(specification.before[index]), label(specification.after[index])] : [null, null];
    const setPosition = ({ position }: THREE.Sprite) => position.set(seat.x, LABEL_Y, seat.z);
    forEach(compact([beforeLabel, afterLabel]), setPosition);
    if (afterLabel) afterLabel.visible = false;
    root.add(
      parts.group,
      ...makePlate(seat.plate.x, seat.plate.z, fadeOf(index, labelled)),
      bowl.group,
      pick,
      lack,
      ...compact([beforeLabel, afterLabel])
    );
    return {
      seat,
      shirt: parts.shirt,
      hit: parts.hit,
      bowl,
      label: beforeLabel,
      done: afterLabel,
      pick,
      lack,
      bowlScale: 0,
    };
  };

  const diners = map(seats, createDiner);

  const spot = stackSpot(specification.isEndless, specification.diners);
  const stack = makeStack(spot.x, spot.z, specification.isEndless ? 7 : specification.plates, specification.isEndless);
  const stackRing = makeRing(CORAL, 0.3);
  stackRing.position.set(spot.x, 0.015, spot.z);
  const server = makeServer();
  server.group.position.set(spot.x + 0.35, 0, spot.z);
  root.add(stack.group, stackRing, server.group);
  const createPoint = ({ x, z }: Seat) => [
    new THREE.Vector3(x - 0.22, 0, z - 0.22),
    new THREE.Vector3(x + 0.22, LABEL_Y, z + 0.22),
  ];

  const points = flatMap(take(seats, labelled || seats.length), createPoint);
  const bounds = new THREE.Box3().setFromPoints([
    ...points,
    new THREE.Vector3(spot.x - 0.4, 0, spot.z + 0.25),
    new THREE.Vector3(spot.x + 0.5, 0.9, spot.z),
  ]);
  const labels = flatMap(diners, collectDinerLabels);
  const start = Math.atan2(spot.z, spot.x + 0.35);
  return {
    specification,
    diners,
    server,
    stack,
    stackRing,
    labels,
    bounds,
    shown: 0,
    lastLay: 0,
    angle: start,
    radius: Math.hypot(spot.x + 0.35, spot.z),
  };
}
