import * as THREE from "three";
import { constant, map, takeRight } from "lodash-es";
import { match } from "ts-pattern";
import { makeBeamMaterial, makeBlock, makeRisoMaterial, makeTextSprite, shadowed } from "../engine";
import type { GamePalette } from "../engine/types";
import type { BeadKit } from "./beads";
import { markText } from "./look";
import type { NumberDomain, TowerSpecification } from "./types";

interface MeasureNumberMuzzleInput {
  domain: NumberDomain;
}

interface WhenWordInput {
  alphabet: string;
}

/**
 * Tower models. A number tower is a stack of tiers, widest at the bottom: the
 * ℝ tower literally contains the ℚ, ℤ and ℕ tiers (ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ), crowned by ℕ.
 */

const TIER_HEIGHT = 0.3;
const CHAIN: NumberDomain[] = ["R", "Q", "Z", "N"];

const tierColor = (domain: NumberDomain, { sage, gold, clay, nila, soga }: GamePalette) =>
  match(domain)
    .with("Zpos", constant(sage))
    .with("N", constant(gold))
    .with("Z", constant(clay))
    .with("Q", constant(nila))
    .with("R", constant(soga))
    .exhaustive();

const tiersOf = (domain: NumberDomain): NumberDomain[] =>
  domain === "Zpos" ? ["Zpos"] : takeRight(CHAIN, CHAIN.length - CHAIN.indexOf(domain));

export interface TowerModel {
  readonly group: THREE.Group;
  /** Height where projectiles leave the tower. */
  readonly muzzle: number;
}

function numberTower(domain: NumberDomain, palette: GamePalette): THREE.Object3D[] {
  const createTier = (numberDomain: NumberDomain, index: number) => {
    const tier = makeBlock(
      0.64 - index * 0.12,
      TIER_HEIGHT - 0.04,
      0.64 - index * 0.12,
      { color: tierColor(numberDomain, palette), halftone: 0.35 },
      0.07
    );
    tier.position.y = 0.14 + index * TIER_HEIGHT;
    return tier;
  };
  return map(tiersOf(domain), createTier);
}

function loom(alphabet: string, palette: GamePalette, kit: BeadKit): THREE.Object3D[] {
  const wood = makeRisoMaterial({ color: palette.clay, halftone: 0.35 });
  const post = new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8);
  const createMesh = (x: number) => {
    const mesh = new THREE.Mesh(post, wood);
    mesh.position.set(x, 0.58, 0);
    return mesh;
  };
  const posts = map([-0.26, 0.26], createMesh);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 0.07), wood);
  bar.position.y = 1.02;
  const createBead = (character: string, index: number) => {
    const bead = kit.make(character, 1.1);
    bead.position.set((index - (alphabet.length - 1) / 2) * 0.2, 0.62, 0);
    return bead;
  };
  const beads = map([...alphabet], createBead);
  return [...posts, bar, ...beads];
}

function net(palette: GamePalette): THREE.Object3D[] {
  const { nila, clay, water } = palette;
  const hoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.045, 10, 32),
    makeRisoMaterial({ color: nila, halftone: 0.3 })
  );
  hoop.position.y = 0.72;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.45, 8), makeRisoMaterial({ color: clay }));
  post.position.y = 0.3;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.6, 24, 1, true), makeBeamMaterial(water));
  beam.position.y = 0.85;
  beam.castShadow = false;
  return [hoop, post, beam];
}

/** Height where projectiles leave a tower of this kind. */
export const muzzleOf = (specification: TowerSpecification) => {
  const measureNumberMuzzle = ({ domain }: MeasureNumberMuzzleInput) => 0.14 + tiersOf(domain).length * TIER_HEIGHT;
  return match(specification).with({ kind: "number" }, measureNumberMuzzle).otherwise(constant(1.1));
};

/** Build a tower model; the base slab and glyph sign are shared by all kinds. */
export function makeTowerModel(
  specification: TowerSpecification,
  palette: GamePalette,
  kit: BeadKit,
  hasSign = true
): TowerModel {
  const { inkSoft, paper, ink } = palette;
  const group = new THREE.Group();
  const base = makeBlock(0.78, 0.1, 0.78, { color: inkSoft, halftone: 0.4 }, 0.08);
  const buildNumberTower = ({ domain }: MeasureNumberMuzzleInput) => numberTower(domain, palette);
  const whenWord = ({ alphabet }: WhenWordInput) => loom(alphabet, palette, kit);
  const whenStream = () => net(palette);
  const parts = match(specification)
    .with({ kind: "number" }, buildNumberTower)
    .with({ kind: "word" }, whenWord)
    .with({ kind: "stream" }, whenStream)
    .exhaustive();
  group.add(base, ...parts);
  shadowed(group);
  const muzzle = muzzleOf(specification);
  if (hasSign) {
    const sign = makeTextSprite(specification.glyph, { background: paper, border: ink, size: 0.38 });
    sign.position.y = muzzle + 0.32;
    group.add(markText(sign));
  }
  return { group, muzzle };
}
