import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { EASE, makeBlock, makeFigure, makeRisoMaterial, makeToken, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { ISLAND_RADIUS, LANE_Y } from "./layout";
import type { Goods } from "./types";

/**
 * The captain's kora-kora: a slim hull with outriggers, a mast with a woven
 * sail, the captain at the stern and the spice aboard on the deck. It sails a
 * lane by following the lane's course, bobbing gently when moored.
 */

const HULL = "#7a4a2a";
const SAIL = "#e8d3a0";

const removeFromParentForSetCargo = (child: THREE.Object3D) => child.removeFromParent();

export function makeShip(palette: GamePalette) {
  const { paperDeep, ink, soga, gold } = palette;
  const group = new THREE.Group();
  const body = new THREE.Group();
  const hull = makeBlock(0.62, 0.12, 0.2, { color: HULL, halftone: 0.4 }, 0.05);
  hull.position.set(0, -0.06, 0);
  const bowGeometry = new THREE.ConeGeometry(0.1, 0.22, 4);
  const bowMaterial = makeRisoMaterial({ color: HULL, halftone: 0.4 });
  const createBow = (side: number) => {
    const bow = shadowed(new THREE.Mesh(bowGeometry, bowMaterial));
    bow.rotation.z = (-side * Math.PI) / 2;
    bow.position.set(side * 0.4, 0, 0);
    return bow;
  };
  const ends = map([1, -1], createBow);
  const floatGeometry = new THREE.CylinderGeometry(0.025, 0.025, 0.66, 6);
  const floatMaterial = makeRisoMaterial({ color: paperDeep, halftone: 0.3 });
  const createMesh = (z: number) => {
    const mesh = new THREE.Mesh(floatGeometry, floatMaterial);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(0, -0.02, z);
    return mesh;
  };
  const floats = map([0.28, -0.28], createMesh);
  const mast = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.7, 6), makeRisoMaterial({ color: ink }))
  );
  mast.position.set(0.04, 0.38, 0);
  const shape = new THREE.Shape([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.36, 0.06),
    new THREE.Vector2(0.02, 0.56),
  ]);
  const sail = shadowed(
    new THREE.Mesh(
      new THREE.ShapeGeometry(shape),
      makeRisoMaterial({ color: SAIL, halftone: 0.35, emissive: soga, emissiveIntensity: 0.08 })
    )
  );
  sail.material.side = THREE.DoubleSide;
  sail.position.set(0.05, 0.12, 0.01);
  const captain = makeFigure(soga, gold);
  captain.scale.setScalar(0.42);
  captain.position.set(-0.24, 0.04, 0);
  const deck = new THREE.Group();
  body.add(hull, mast, sail, captain, deck, ...ends, ...floats);
  group.add(body);
  const course: { progress: number; curve: THREE.Curve<THREE.Vector3> | null } = { progress: 0, curve: null };

  /** Shows one token per spice aboard. */
  const setCargo = (cargo: Goods[]) => {
    forEach([...deck.children], removeFromParentForSetCargo);
    const loadGoodsToken = (goods: Goods, index: number) => {
      const token = makeToken(goods);
      token.scale.setScalar(0.62);
      token.position.set(0.2 - index * 0.14, 0.04, (index % 2) * 0.06 - 0.03);
      deck.add(token);
    };
    forEach(cargo, loadGoodsToken);
  };

  const heading = (direction: THREE.Vector3) => {
    group.rotation.y = Math.atan2(-direction.z, direction.x);
  };

  /** Moors beside an island (used at the start). */
  const moor = (at: THREE.Vector3) => {
    group.position.set(at.x + ISLAND_RADIUS + 0.3, LANE_Y, at.z + 0.25);
    heading(new THREE.Vector3(0, 0, -1));
  };

  /** Puts the ship on its course at the current progress. */
  const follow = () => {
    if (!course.curve) return;
    const point = course.curve.getPoint(course.progress);
    group.position.set(point.x, LANE_Y, point.z);
    heading(course.curve.getTangent(Math.min(0.999, course.progress)));
  };

  /** Sails along a lane's course; resolves on arrival. */
  const sailAlong = async ({ to }: Tweener, curve: THREE.Curve<THREE.Vector3>, seconds: number) => {
    const start = curve.getPoint(0);
    await to(group.position, { x: start.x, z: start.z }, 0.16, EASE.inOutCubic);
    Object.assign(course, { progress: 0, curve });
    await to(course, { progress: 1 }, seconds, EASE.inOutCubic);
    follow();
    course.curve = null;
  };

  const tick = (elapsed: number) => {
    follow();
    body.position.y = Math.sin(elapsed * 2.1) * 0.02;
    body.rotation.x = Math.sin(elapsed * 1.4) * 0.04;
  };

  return { group, setCargo, moor, sailAlong, tick };
}

export type Ship = ReturnType<typeof makeShip>;
