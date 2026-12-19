import * as THREE from "three";
import { flatMap, fromPairs, map } from "lodash-es";
import type { PtlPattern, PtlReply, PtlSignal } from "@/data/schema/partial-lab";
import { HULLS, LAMP_Y, addIsland, addNight, addTower, makeBeam, makeBoat, makeLampHead } from "./ptl-beacon-props";

/** Distance of the boats from the lighthouse, and the arc of sea (facing the viewer) they ride on. */
const RADIUS = 2.45;
const ARC_FROM = 0.16 * Math.PI;
const ARC_TO = 0.84 * Math.PI;

export interface BoatRig {
  readonly x: string;
  /** Lantern glass colour of the signal. */
  readonly color: string;
  readonly group: THREE.Group;
  readonly lanternMat: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
  /** Yaw that aims the lamp head (+x) at this boat. */
  readonly yaw: number;
  readonly phase: number;
}

export interface BeamRig {
  readonly key: string;
  /** The signal whose boat this beam reaches. */
  readonly x: string;
  readonly mat: THREE.MeshBasicMaterial;
  readonly mesh: THREE.Mesh;
  /** Eased visibility 0 → 1. */
  s: number;
}

export interface BeaconRig {
  readonly boats: BoatRig[];
  readonly beams: BeamRig[];
  readonly head: THREE.Group;
  readonly lampMat: THREE.MeshStandardMaterial;
  readonly coneMat: THREE.MeshBasicMaterial;
  readonly light: THREE.PointLight;
  /** How the lamp shows each reply. */
  readonly patterns: Record<string, PtlPattern>;
  /** Flashes still to play: signal x starts at time `at`. */
  schedule: { x: string; at: number }[];
  lastPulse: number;
}

const boatAngle = (count: number, i: number) => (count < 2 ? Math.PI / 2 : ARC_FROM + ((ARC_TO - ARC_FROM) * i) / (count - 1));

/** Builds the night sea, Pulau Lengkuas with its lighthouse, one boat per signal, and a hidden beam for every pair. */
export function buildBeaconScene(scene: THREE.Scene, root: THREE.Group, signals: PtlSignal[], replies: PtlReply[]): BeaconRig {
  addNight(scene, root);
  addIsland(root);
  addTower(root);
  const lamp = makeLampHead();
  root.add(lamp.head);

  const boats = map(signals, ({ id, color }, i) => {
    const angle = boatAngle(signals.length, i);
    const boat = makeBoat(id, HULLS[i % HULLS.length], color);
    boat.group.position.set(RADIUS * Math.cos(angle), 0, RADIUS * Math.sin(angle));
    boat.group.rotation.y = -angle + Math.PI / 2;
    root.add(boat.group);
    return { x: id, color, group: boat.group, lanternMat: boat.lanternMat, hit: boat.hit, yaw: -angle, phase: i * 1.3 };
  });

  const from = new THREE.Vector3(0, LAMP_Y, 0);
  const beams = flatMap(boats, ({ group, color, x }) =>
    map(replies, ({ id }, j) => {
      const to = group.position.clone().add(new THREE.Vector3(0, 0.5 + j * 0.06, 0));
      const beam = makeBeam(from, to, color);
      beam.mesh.visible = false;
      beam.mesh.renderOrder = 2;
      root.add(beam.mesh);
      return { key: `${x}>${id}`, x, mat: beam.mat, mesh: beam.mesh, s: 0 };
    })
  );

  const patterns = fromPairs(map(replies, ({ id, pattern }) => [id, pattern]));
  return { boats, beams, head: lamp.head, lampMat: lamp.lampMat, coneMat: lamp.coneMat, light: lamp.light, patterns, schedule: [], lastPulse: 0 };
}
