import * as THREE from "three";
import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, makeTextSprite, shadowed } from "../engine";
import type { GamePalette } from "../engine/types";
import type { BeadKit } from "./beads";
import { markText } from "./look";
import { wordLetters } from "./unit-letters";
import type { Unit } from "./simulation-types";
import { addAll } from "@/lib/three-add";

/**
 * Wanderer models: a number is a floating stone with its label; a word is a
 * thread of letter beads (its length is the bead count; Λ is a bare thread).
 * Extra hit points show as shell rings around the wanderer.
 */

export interface UnitModel {
  readonly group: THREE.Group;
  /** Shell rings, one per extra hit point; the view hides them as hits land. */
  readonly shells: THREE.Object3D[];
  readonly sprite: THREE.Sprite;
}

/** Screen-right in the true isometric view, so threads read left to right. */
const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const BEAD_STEP = 0.2;

function stone(palette: GamePalette): THREE.Object3D[] {
  const { paperDeep, inkSoft } = palette;
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.24),
    makeRisoMaterial({ color: paperDeep, roughness: 0.9, halftone: 0.5, ink: inkSoft })
  );
  rock.position.y = 0.32;
  return [rock];
}

function thread(word: string, palette: GamePalette, kit: BeadKit): THREE.Object3D[] {
  const { ink } = palette;
  const letters = wordLetters(word);
  const span = Math.max(0.36, letters.length * BEAD_STEP + 0.12);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, span, 6), makeRisoMaterial({ color: ink }));
  cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), SCREEN_RIGHT);
  cord.position.y = 0.3;
  const createKnot = (side: number) => {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), makeRisoMaterial({ color: ink }));
    knot.position
      .copy(SCREEN_RIGHT)
      .multiplyScalar((side * span) / 2)
      .setY(0.3);
    return knot;
  };
  const knots = map([-1, 1], createKnot);
  const createBead = (letter: string, index: number) => {
    const bead = kit.make(letter);
    bead.position
      .copy(SCREEN_RIGHT)
      .multiplyScalar((index - (letters.length - 1) / 2) * BEAD_STEP)
      .setY(0.3);
    return bead;
  };
  const beads = map(letters, createBead);
  return [cord, ...knots, ...beads];
}

export function makeUnitModel(unit: Unit, palette: GamePalette, kit: BeadKit): UnitModel {
  const { gold, paper, ink } = palette;
  const { kind, label, maxHealth } = unit;
  const group = new THREE.Group();
  const whenWord = () => thread(label, palette, kit);
  const otherwiseBody = () => stone(palette);
  const body = match(kind).with("word", whenWord).otherwise(otherwiseBody);
  const createShell = (index: number) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.34 + index * 0.07, 0.022, 6, 28),
      makeRisoMaterial({ color: gold })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.3;
    return ring;
  };
  const shells = times(maxHealth - 1, createShell);
  addAll(group, ...body, ...shells);
  shadowed(group, true, false);
  const sprite = makeTextSprite(label, { background: paper, border: ink, size: 0.4 });
  sprite.position.y = 0.86;
  group.add(markText(sprite));
  return { group, shells, sprite };
}
