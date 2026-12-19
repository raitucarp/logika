import * as THREE from "three";
import { makeBeamMaterial, makeBlock, makeFigure, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { LAMP_ON } from "./boat";

/**
 * The old lighthouse of Pulau Lengkuas on its granite: a white tower, the
 * gallery, the glowing lamp room under a red cap, the keeper's house, and
 * Nurul on the gallery. The beam sweeps the sea; when the lamp answers a
 * boat it swings to that channel and shines (a reply) or goes out (dark).
 */

const TOWER_H = 2.6;
const BEAM_LEN = 6;

export function makeLighthouse(palette: GamePalette) {
  const { nila, ink, soga, clay, paper } = palette;
  const group = new THREE.Group();
  const white = makeRisoMaterial({ color: "#f4efe4", halftone: 0.3 });
  const tower = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.44, TOWER_H, 16), white));
  tower.position.y = TOWER_H / 2;
  const door = makeBlock(0.18, 0.3, 0.06, { color: nila, halftone: 0.2 }, 0.02);
  door.position.set(0, 0, 0.41);
  const gallery = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 18), makeRisoMaterial({ color: ink })));
  gallery.position.y = TOWER_H + 0.04;
  const roomMat = new THREE.MeshBasicMaterial({ color: LAMP_ON, transparent: true, opacity: 0.95 });
  const room = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.36, 14), roomMat);
  room.position.y = TOWER_H + 0.26;
  const cap = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.36, 14), makeRisoMaterial({ color: soga, halftone: 0.3 })));
  cap.position.y = TOWER_H + 0.62;
  const nurul = makeFigure(clay, paper);
  nurul.scale.setScalar(0.55);
  nurul.position.set(0.3, TOWER_H + 0.08, 0.22);

  const house = new THREE.Group();
  const walls = makeBlock(0.9, 0.5, 0.7, { color: "#efe8da", halftone: 0.3 }, 0.05);
  const roof = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.42, 4), makeRisoMaterial({ color: soga, halftone: 0.3 })));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.7;
  house.add(walls, roof);
  house.position.set(1.0, 0, 0.35);

  // The beam: yaw about the tower, pitch down toward the water.
  const yaw = new THREE.Group();
  yaw.position.y = TOWER_H + 0.26;
  const pitch = new THREE.Group();
  const beamGeo = new THREE.CylinderGeometry(0.75, 0.06, BEAM_LEN, 18, 1, true).translate(0, BEAM_LEN / 2, 0).rotateX(Math.PI / 2);
  const beam = new THREE.Mesh(beamGeo, makeBeamMaterial(LAMP_ON));
  beam.renderOrder = 3;
  pitch.add(beam);
  yaw.add(pitch);
  group.add(tower, door, gallery, room, cap, nurul, house, yaw);
  const aim = { yaw: 0, pitch: 0.22, len: 1, isLit: true };

  /** Point the beam at a site point (relative to the tower), lit or dark. */
  const answer = (dx: number, dz: number, isLit: boolean) => {
    const flat = Math.hypot(dx, dz);
    Object.assign(aim, { yaw: Math.atan2(dx, dz), pitch: Math.atan2(TOWER_H + 0.2, flat), len: Math.hypot(flat, TOWER_H) / BEAM_LEN, isLit });
  };

  /** `aiming`: the lamp holds its answer; otherwise the beam sweeps slowly round. */
  const tick = (deltaSeconds: number, elapsed: number, isAiming: boolean) => {
    const goal = isAiming ? aim : { yaw: yaw.rotation.y, pitch: 0.22, len: 1, isLit: true };
    const k = 1 - Math.exp(-deltaSeconds * (isAiming ? 10 : 2));
    const turn = Math.atan2(Math.sin(goal.yaw - yaw.rotation.y), Math.cos(goal.yaw - yaw.rotation.y));
    yaw.rotation.y += isAiming ? turn * k : deltaSeconds * 0.4;
    pitch.rotation.x += (goal.pitch - pitch.rotation.x) * k;
    beam.scale.z += (goal.len - beam.scale.z) * k;
    beam.visible = goal.isLit;
    roomMat.color.set(goal.isLit ? LAMP_ON : "#2a2f3a");
    nurul.rotation.y = Math.sin(elapsed * 0.5) * 0.6;
  };

  return { group, answer, tick, height: TOWER_H };
}

export type Lighthouse = ReturnType<typeof makeLighthouse>;
