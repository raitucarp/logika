import * as THREE from "three";
import { constant, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeFigure, makeMarker, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { WOOD, WOOD_LIGHT } from "./door-kit";
import { HOUSE } from "./layout";
import type { Plan } from "./plan";
import { hitBox } from "./sprites";

/**
 * The betang around the doors: the long wall, the gallery floor on its
 * stilts, the long gable roof, the notched-log stair (hejan) with a carved
 * hornbill post at door 0, and Tingang on the gallery in front of the door
 * he faces. Wall, floor and roof are uniform, so they never need to scroll.
 */

const ROOF = "#5b3a22";
const THATCH = "#8a6a3a";

function makeRoof(length: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-1.55, 0);
  shape.lineTo(1.55, 0);
  shape.lineTo(0, 1.25);
  shape.lineTo(-1.55, 0);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
  geometry.rotateY(Math.PI / 2);
  geometry.translate(-length / 2, 0, 0);
  return shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color: THATCH, halftone: 0.55, ink: ROOF })));
}

/** A carved hornbill (burung tingang) on a post: body, white-tipped tail, casque and long beak. */
function makeHornbill(palette: GamePalette) {
  const { ink, paper, gold, soga } = palette;
  const bird = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), makeRisoMaterial({ color: ink, halftone: 0.3 }));
  body.scale.set(1.3, 0.9, 0.8);
  const tail = makeBlock(0.34, 0.05, 0.14, { color: paper, halftone: 0.2 }, 0.02);
  tail.position.set(-0.28, 0.02, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), makeRisoMaterial({ color: ink }));
  head.position.set(0.18, 0.15, 0);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), makeRisoMaterial({ color: gold }));
  beak.rotation.z = -Math.PI / 2.3;
  beak.position.set(0.36, 0.12, 0);
  const casque = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 8), makeRisoMaterial({ color: soga }));
  casque.rotation.z = -Math.PI / 2.8;
  casque.position.set(0.3, 0.23, 0);
  bird.add(body, tail, head, beak, casque);
  return shadowed(bird);
}

/** The hejan: a notched log leaning from the gallery edge down to the yard, with a hornbill post beside it. */
function makeStair(palette: GamePalette) {
  const group = pickable(new THREE.Group(), { stair: true });
  const run = 1.0;
  const log = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, Math.hypot(HOUSE.floor, run) + 0.2, 9),
      makeRisoMaterial({ color: WOOD_LIGHT, halftone: 0.4 })
    )
  );
  log.rotation.x = -Math.atan2(run, HOUSE.floor);
  log.position.set(0, HOUSE.floor / 2, HOUSE.depth + run / 2);
  const createNotch = (index: number) => {
    const block = makeBlock(0.26, 0.04, 0.1, { color: WOOD, halftone: 0.3 }, 0.01);
    const notchProgress = (index + 0.6) / 4.4;
    block.position.set(0, HOUSE.floor * (1 - notchProgress) + 0.02, HOUSE.depth + run * notchProgress);
    return block;
  };
  const notches = times(4, createNotch);
  const post = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, HOUSE.floor + 1.5, 8),
      makeRisoMaterial({ color: WOOD, halftone: 0.35 })
    )
  );
  post.position.set(-0.45, (HOUSE.floor + 1.5) / 2, HOUSE.depth - 0.05);
  const bird = makeHornbill(palette);
  bird.position.set(-0.45, HOUSE.floor + 1.6, HOUSE.depth - 0.05);
  const hit = hitBox(0.9, HOUSE.floor + 1.8, 0.6);
  hit.position.set(-0.3, 0, HOUSE.depth);
  group.add(log, ...notches, post, bird, hit);
  return group;
}

const hideFrame = ({ userData }: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>) =>
  (userData.noFrame = true);

export function buildBody(plan: Plan, palette: GamePalette) {
  const { nila, gold } = palette;
  const { doors, deltaX } = plan;
  const group = new THREE.Group();
  const length = (doors + 30) * deltaX;
  const wall = makeBlock(length, HOUSE.door + 0.85, 0.2, { color: WOOD, halftone: 0.4 }, 0.04);
  wall.position.set(0, HOUSE.floor, -0.12);
  const floor = makeBlock(
    length,
    0.1,
    HOUSE.depth + 0.3,
    { color: WOOD_LIGHT, halftone: 0.35, hasGrid: true, gridColor: WOOD },
    0.03
  );
  floor.position.set(0, HOUSE.floor - 0.1, (HOUSE.depth - 0.3) / 2);
  const roof = makeRoof(length);
  roof.position.set(0, HOUSE.floor + HOUSE.door + 0.78, -0.9);
  const under = makeBlock(length, HOUSE.floor, 1.6, { color: "#3c2a1c", halftone: 0.2 }, 0.02);
  under.position.set(0, 0, -1.1);
  const stair = makeStair(palette);
  const tingang = makeFigure(nila, gold);
  tingang.scale.setScalar(0.82);
  tingang.position.set(0, HOUSE.floor, 0.5);
  tingang.rotation.y = Math.PI;
  const here = makeMarker(gold, 0.32);
  here.position.set(0, HOUSE.floor + 0.02, 0.45);
  group.add(wall, floor, roof, under, stair, tingang, here);
  map([wall, floor, roof, under], hideFrame);
  const life = { walk: 0, knock: 9, face: Math.PI };

  return {
    group,
    stair,
    tingang,
    /** Moves the stair with the row (door 0 sits at its head). */
    place: (scroll: number) => (stair.position.x = (0 - scroll) * deltaX),
    /** Tingang faces the way he walks (or the door), and knocks. */
    face: (direction: number) =>
      (life.face = match(direction)
        .when(constant(direction > 0), constant(Math.PI / 2))
        .when(constant(direction < 0), constant(-Math.PI / 2))
        .otherwise(constant(Math.PI))),
    walking: (isOn: boolean) => (life.walk = isOn ? 1 : 0),
    knock: () => (life.knock = 0),
    tick: (deltaSeconds: number, elapsed: number) => {
      life.knock += deltaSeconds;
      const lean = Math.sin(Math.min(life.knock * 10, Math.PI)) * 0.35 * Math.exp(-life.knock * 3);
      tingang.rotation.y += (life.face - tingang.rotation.y) * (1 - Math.exp(-deltaSeconds * 12));
      tingang.rotation.x = -lean;
      tingang.position.y = HOUSE.floor + life.walk * Math.abs(Math.sin(elapsed * 14)) * 0.06;
      here.rotation.z = elapsed * 0.8;
    },
  };
}

export type Body = ReturnType<typeof buildBody>;
