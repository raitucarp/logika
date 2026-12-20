import * as THREE from "three";
import { flatMap, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createObjectionMaterials, placeObject, type ObjectionMaterials } from "./sculpt-objection-materials";
import { makeOrderStair, makeTwinChests } from "./sculpt-objection-order";
import { makeSelfBasket } from "./sculpt-objection-basket";
import { makeAgreementGong, makeNameBoards } from "./sculpt-objection-boards";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "three-objections";
const DECK_TOP = -0.61;

/** Labels live in `copy/assembly3d.json` under `parts["three-objections"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

/** The three glyphs painted on the name boards, from `copy/assembly3d.json` `boardGlyphs`. */
const boardGlyphs = (): string[] => get(assembly3dCopy, ["boardGlyphs", VARIANT], []);

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** Pendapa floor: a stone umpak base, teak planks and four slim soko guru pillars. */
function buildPendapaFloor(root: THREE.Group, materials: ObjectionMaterials) {
  const { stone, teak, darkTeak, gold } = materials;
  const base = placeObject(new THREE.BoxGeometry(5.2, 0.3, 4.4), stone, 0, -0.81, 0);
  const floor = placeObject(new THREE.BoxGeometry(4.9, 0.05, 4.1), teak, 0, DECK_TOP - 0.025, 0);
  const step = placeObject(new THREE.BoxGeometry(1.4, 0.15, 0.4), stone, 0, -0.88, 2.4);
  root.add(base, floor, step);
  const pillarGeometry = new THREE.CylinderGeometry(0.06, 0.075, 1.5, 14);
  const capGeometry = new THREE.BoxGeometry(0.2, 0.08, 0.2);
  const placePillarPair = (side: number) => {
    const placePillar = (otherSide: number) => [
      placeObject(pillarGeometry, darkTeak, side * 2.3, DECK_TOP + 0.75, otherSide * 1.9),
      placeObject(capGeometry, gold, side * 2.3, DECK_TOP + 1.54, otherSide * 1.9),
      placeObject(capGeometry, stone, side * 2.3, DECK_TOP + 0.04, otherSide * 1.9),
    ];
    return flatMap([-1, 1], placePillar);
  };
  root.add(...flatMap([-1, 1], placePillarPair));
}

/**
 * "Pendapa Tiga Keberatan": a village hall where the claim "a relation IS a set" is weighed.
 * Steps: the order stair R → twin chests R and S → the self-swallowing basket of ∈ →
 * three name boards and the predicate rope → the agreement gong.
 */
export function buildThreeObjectionsDiorama(
  root: THREE.Group,
  surface: SharedSurfacePack,
  registerPart: PartRegistrar
) {
  const materials = createObjectionMaterials(surface);
  buildPendapaFloor(root, materials);

  const stair = makeOrderStair(materials);
  stair.rotation.y = 0.45;
  registerPart(1, labelFor(1), stair, at(-1.4, -1.0), at(-2.3, -1.6, 1.0), 0.75);

  const chests = makeTwinChests(materials);
  chests.rotation.y = -0.45;
  registerPart(2, labelFor(2), chests, at(1.35, -1.0), at(2.25, -1.6, 1.0), 0.8);

  registerPart(3, labelFor(3), makeSelfBasket(materials), at(-1.45, 0.95), at(-2.45, 1.55, 0.9), 0.6);

  registerPart(4, labelFor(4), makeNameBoards(materials, boardGlyphs()), at(0, 0.05), at(0, 0.05, 1.5), 0.9);

  const gong = makeAgreementGong(materials);
  gong.rotation.y = -0.5;
  registerPart(5, labelFor(5), gong, at(1.45, 1.0), at(2.4, 1.6, 0.9), 0.6);
}
