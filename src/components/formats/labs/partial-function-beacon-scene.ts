import * as THREE from "three";
import { flatMap, fromPairs, map } from "lodash-es";
import type { PartialFunctionPattern, PartialFunctionReply, PartialFunctionSignal } from "@/data/schema/partial-lab";
import {
  HULLS,
  LAMP_Y,
  addIsland,
  addNight,
  addTower,
  makeBeam,
  makeBoat,
  makeLampHead,
} from "./partial-function-beacon-props";

interface CreateBeamInput {
  group: THREE.Group;
  color: string;
  x: string;
}

/** Distance of the boats from the lighthouse, and the arc of sea (facing the viewer) they ride on. */
const RADIUS = 2.45;
const ARC_FROM = 0.16 * Math.PI;
const ARC_TO = 0.84 * Math.PI;

export interface BoatRig {
  readonly x: string;
  /** Lantern glass colour of the signal. */
  readonly color: string;
  readonly group: THREE.Group;
  readonly lanternMaterial: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
  /** Yaw that aims the lamp head (+x) at this boat. */
  readonly yaw: number;
  readonly phase: number;
}

export interface BeamRig {
  readonly key: string;
  /** The signal whose boat this beam reaches. */
  readonly x: string;
  readonly material: THREE.MeshBasicMaterial;
  readonly mesh: THREE.Mesh;
  /** Eased visibility 0 → 1. */
  visibility: number;
}

export interface BeaconRig {
  readonly boats: BoatRig[];
  readonly beams: BeamRig[];
  readonly head: THREE.Group;
  readonly lampMaterial: THREE.MeshStandardMaterial;
  readonly coneMaterial: THREE.MeshBasicMaterial;
  readonly light: THREE.PointLight;
  /** How the lamp shows each reply. */
  readonly patterns: Record<string, PartialFunctionPattern>;
  /** Flashes still to play: signal x starts at time `at`. */
  schedule: { x: string; at: number }[];
  lastPulse: number;
}

const boatAngle = (count: number, index: number) =>
  count < 2 ? Math.PI / 2 : ARC_FROM + ((ARC_TO - ARC_FROM) * index) / (count - 1);

/** Builds the night sea, Pulau Lengkuas with its lighthouse, one boat per signal, and a hidden beam for every pair. */
export function buildBeaconScene(
  scene: THREE.Scene,
  root: THREE.Group,
  signals: PartialFunctionSignal[],
  replies: PartialFunctionReply[]
): BeaconRig {
  addNight(scene, root);
  addIsland(root);
  addTower(root);
  const lamp = makeLampHead();
  root.add(lamp.head);
  const createBoat = ({ id, color }: PartialFunctionSignal, index: number) => {
    const angle = boatAngle(signals.length, index);
    const boat = makeBoat(id, HULLS[index % HULLS.length], color);
    boat.group.position.set(RADIUS * Math.cos(angle), 0, RADIUS * Math.sin(angle));
    boat.group.rotation.y = -angle + Math.PI / 2;
    root.add(boat.group);
    return {
      x: id,
      color,
      group: boat.group,
      lanternMaterial: boat.lanternMaterial,
      hit: boat.hit,
      yaw: -angle,
      phase: index * 1.3,
    };
  };

  const boats = map(signals, createBoat);

  const from = new THREE.Vector3(0, LAMP_Y, 0);
  const createBeam = ({ group, color, x }: CreateBeamInput) => {
    const createReplyBeam = ({ id }: PartialFunctionReply, index: number) => {
      const to = group.position.clone().add(new THREE.Vector3(0, 0.5 + index * 0.06, 0));
      const beam = makeBeam(from, to, color);
      beam.mesh.visible = false;
      beam.mesh.renderOrder = 2;
      root.add(beam.mesh);
      return { key: `${x}>${id}`, x, material: beam.material, mesh: beam.mesh, visibility: 0 };
    };
    return map(replies, createReplyBeam);
  };
  const beams = flatMap(boats, createBeam);
  const createPattern = ({ id, pattern }: PartialFunctionReply): [string, PartialFunctionPattern] => [id, pattern];

  const patterns = fromPairs(map(replies, createPattern));
  return {
    boats,
    beams,
    head: lamp.head,
    lampMaterial: lamp.lampMaterial,
    coneMaterial: lamp.coneMaterial,
    light: lamp.light,
    patterns,
    schedule: [],
    lastPulse: 0,
  };
}
