import * as THREE from "three";
import { map, takeRight } from "lodash-es";
import { match } from "ts-pattern";
import { makeBeamMaterial, makeBlock, makeRisoMaterial, makeTextSprite, shadowed } from "../engine";
import type { GamePalette } from "../engine/types";
import type { BeadKit } from "./beads";
import { markText } from "./look";
import type { NumberDomain, TowerSpec } from "./types";

/**
 * Tower models. A number tower is a stack of tiers, widest at the bottom: the
 * ℝ tower literally contains the ℚ, ℤ and ℕ tiers (ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ), crowned by ℕ.
 */

const TIER_H = 0.3;
const CHAIN: NumberDomain[] = ["R", "Q", "Z", "N"];

const tierColor = (domain: NumberDomain, palette: GamePalette) =>
  match(domain)
    .with("Zpos", () => palette.sage)
    .with("N", () => palette.gold)
    .with("Z", () => palette.clay)
    .with("Q", () => palette.nila)
    .with("R", () => palette.soga)
    .exhaustive();

const tiersOf = (domain: NumberDomain): NumberDomain[] =>
  domain === "Zpos" ? ["Zpos"] : takeRight(CHAIN, CHAIN.length - CHAIN.indexOf(domain));

export interface TowerModel {
  group: THREE.Group;
  /** Height where projectiles leave the tower. */
  muzzle: number;
}

function numberTower(domain: NumberDomain, palette: GamePalette): THREE.Object3D[] {
  return map(tiersOf(domain), (d, i) => {
    const tier = makeBlock(0.64 - i * 0.12, TIER_H - 0.04, 0.64 - i * 0.12, { color: tierColor(d, palette), halftone: 0.35 }, 0.07);
    tier.position.y = 0.14 + i * TIER_H;
    return tier;
  });
}

function loom(alphabet: string, palette: GamePalette, kit: BeadKit): THREE.Object3D[] {
  const wood = makeRisoMaterial({ color: palette.clay, halftone: 0.35 });
  const post = new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8);
  const posts = map([-0.26, 0.26], (x) => {
    const mesh = new THREE.Mesh(post, wood);
    mesh.position.set(x, 0.58, 0);
    return mesh;
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 0.07), wood);
  bar.position.y = 1.02;
  const beads = map([...alphabet], (c, i) => {
    const bead = kit.make(c, 1.1);
    bead.position.set((i - (alphabet.length - 1) / 2) * 0.2, 0.62, 0);
    return bead;
  });
  return [...posts, bar, ...beads];
}

function net(palette: GamePalette): THREE.Object3D[] {
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 10, 32), makeRisoMaterial({ color: palette.nila, halftone: 0.3 }));
  hoop.position.y = 0.72;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.45, 8), makeRisoMaterial({ color: palette.clay }));
  post.position.y = 0.3;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.6, 24, 1, true), makeBeamMaterial(palette.water));
  beam.position.y = 0.85;
  beam.castShadow = false;
  return [hoop, post, beam];
}

/** Height where projectiles leave a tower of this kind. */
export const muzzleOf = (spec: TowerSpec) =>
  match(spec)
    .with({ kind: "number" }, (t) => 0.14 + tiersOf(t.domain).length * TIER_H)
    .otherwise(() => 1.1);

/** Build a tower model; the base slab and glyph sign are shared by all kinds. */
export function makeTowerModel(spec: TowerSpec, palette: GamePalette, kit: BeadKit, withSign = true): TowerModel {
  const group = new THREE.Group();
  const base = makeBlock(0.78, 0.1, 0.78, { color: palette.inkSoft, halftone: 0.4 }, 0.08);
  const parts = match(spec)
    .with({ kind: "number" }, (t) => numberTower(t.domain, palette))
    .with({ kind: "word" }, (t) => loom(t.alphabet, palette, kit))
    .with({ kind: "stream" }, () => net(palette))
    .exhaustive();
  group.add(base, ...parts);
  shadowed(group);
  const muzzle = muzzleOf(spec);
  if (withSign) {
    const sign = makeTextSprite(spec.glyph, { background: palette.paper, border: palette.ink, size: 0.38 });
    sign.position.y = muzzle + 0.32;
    group.add(markText(sign));
  }
  return { group, muzzle };
}
