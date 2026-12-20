import * as THREE from "three";
import { map } from "lodash-es";
import { EASE, makeBlock, makeFigure, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { addAll } from "@/lib/three-add";
import { positionOf } from "./plan";
import type { Pair } from "./types";

/**
 * The tea trolley (lori) with Rido riding it: a wooden tub on four iron
 * wheels and a basket that fills with green leaves at a right bush. It
 * waits on the turntable, runs out along the rail and comes back.
 */

/** Parked on the deck beside the drying house; every run passes through ⟨0, 0⟩. */
const PARK = new THREE.Vector3(0.58, 0, 0.32);

export function buildTrolley(palette: GamePalette) {
  const { ink, soga, gold } = palette;
  const group = new THREE.Group();
  const body = makeBlock(0.42, 0.16, 0.28, { color: "#8a5a34", halftone: 0.4 }, 0.04);
  body.position.y = 0.08;
  const wheelGeometry = new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12);
  const wheelMaterial = makeRisoMaterial({ color: ink, halftone: 0.2 });
  const createWheel = ([x, z]: number[]) => {
    const mesh = shadowed(new THREE.Mesh(wheelGeometry, wheelMaterial));
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, 0.06, z);
    return mesh;
  };
  const wheels = map(
    [
      [-0.13, -0.15],
      [0.13, -0.15],
      [-0.13, 0.15],
      [0.13, 0.15],
    ],
    createWheel
  );
  const leaves = shadowed(
    new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), makeRisoMaterial({ color: "#4f8a3f", halftone: 0.35 }))
  );
  leaves.scale.set(1.2, 0.55, 0.8);
  leaves.position.set(0.06, 0.28, 0);
  leaves.visible = false;
  const rido = makeFigure(soga, gold);
  rido.scale.setScalar(0.5);
  rido.position.set(-0.1, 0.18, 0);
  addAll(group, body, ...wheels, leaves, rido);
  group.position.copy(PARK);
  group.scale.setScalar(0.9);

  const seconds = (distance: number) => Math.min(1.4, 0.35 + distance * 0.16);

  const face = (to: THREE.Vector3) => {
    group.rotation.y = Math.atan2(-(to.z - group.position.z), to.x - group.position.x);
  };
  const move = async (tween: Tweener, to: THREE.Vector3) => {
    face(to);
    await tween.to(group.position, { x: to.x, z: to.z }, seconds(to.distanceTo(group.position)), EASE.inOutCubic);
  };

  /** Rolls onto the turntable, then runs out along the rail to the bush. */
  const go = async (tween: Tweener, pair: Pair) => {
    const { x, z } = positionOf(pair);
    await move(tween, new THREE.Vector3());
    await move(tween, new THREE.Vector3(x, 0, z));
  };

  /** Comes back through the turntable to its parking place, loaded or empty. */
  const back = async (tween: Tweener, isLoaded: boolean) => {
    leaves.visible = isLoaded;
    await move(tween, new THREE.Vector3());
    await move(tween, PARK);
    leaves.visible = false;
  };

  const tick = (elapsed: number) => {
    rido.rotation.y = Math.sin(elapsed * 1.3) * 0.25;
    body.position.y = 0.08 + Math.abs(Math.sin(elapsed * 9)) * 0.006;
  };

  return { group, go, back, tick };
}

export type Trolley = ReturnType<typeof buildTrolley>;
