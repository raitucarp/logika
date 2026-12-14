import * as THREE from "three";
import { flatMap, fromPairs, map } from "lodash-es";
import type { PtlPattern, PtlReply, PtlSignal } from "@/data/schema/partial-lab";
import { HULLS, LAMP_Y, addIsland, addNight, addTower, makeBeam, makeBoat, makeLampHead } from "./ptl-beacon-props";

/** Distance of the boats from the lighthouse, and the arc of sea (facing the viewer) they ride on. */
const RADIUS = 2.45;
const ARC_FROM = 0.16 * Math.PI;
const ARC_TO = 0.84 * Math.PI;

export interface BoatRig {
  x: string;
  /** Lantern glass colour of the signal. */
  color: string;
  group: THREE.Group;
  lanternMat: THREE.MeshStandardMaterial;
  hit: THREE.Mesh;
  /** Yaw that aims the lamp head (+x) at this boat. */
  yaw: number;
  phase: number;
}

export interface BeamRig {
  key: string;
  /** The signal whose boat this beam reaches. */
  x: string;
  mat: THREE.MeshBasicMaterial;
  mesh: THREE.Mesh;
  /** Eased visibility 0 → 1. */
  s: number;
}

export interface BeaconRig {
  boats: BoatRig[];
  beams: BeamRig[];
  head: THREE.Group;
  lampMat: THREE.MeshStandardMaterial;
  coneMat: THREE.MeshBasicMaterial;
  light: THREE.PointLight;
  /** How the lamp shows each reply. */
  patterns: Record<string, PtlPattern>;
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

  const boats = map(signals, (s, i) => {
    const angle = boatAngle(signals.length, i);
    const boat = makeBoat(s.id, HULLS[i % HULLS.length], s.color);
    boat.group.position.set(RADIUS * Math.cos(angle), 0, RADIUS * Math.sin(angle));
    boat.group.rotation.y = -angle + Math.PI / 2;
    root.add(boat.group);
    return { x: s.id, color: s.color, group: boat.group, lanternMat: boat.lanternMat, hit: boat.hit, yaw: -angle, phase: i * 1.3 };
  });

  const from = new THREE.Vector3(0, LAMP_Y, 0);
  const beams = flatMap(boats, (b) =>
    map(replies, (r, j) => {
      const to = b.group.position.clone().add(new THREE.Vector3(0, 0.5 + j * 0.06, 0));
      const beam = makeBeam(from, to, b.color);
      beam.mesh.visible = false;
      beam.mesh.renderOrder = 2;
      root.add(beam.mesh);
      return { key: `${b.x}>${r.id}`, x: b.x, mat: beam.mat, mesh: beam.mesh, s: 0 };
    })
  );

  const patterns = fromPairs(map(replies, (r) => [r.id, r.pattern]));
  return { boats, beams, head: lamp.head, lampMat: lamp.lampMat, coneMat: lamp.coneMat, light: lamp.light, patterns, schedule: [], lastPulse: 0 };
}
