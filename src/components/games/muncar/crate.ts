import { match } from "ts-pattern";
import * as THREE from "three";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Origin } from "./board";
import { CRATE_TOP } from "./plan";
import { hitBox, label, retext } from "./sprites";
import { addAll } from "@/lib/three-add";
import { constant } from "lodash-es";

/**
 * A fish crate: a plastic tub (blue for crates landed in the hall, gold for
 * numbers written in from the shed, clay for crates made by adding or
 * multiplying), crushed ice and two fish on top, and its slip on a label.
 * A crate whose class was shifted wears a red strap across (shape, not only
 * colour) and its label carries the correction mark. It glides toward its
 * target, hops when it is made, and shrinks away when it leaves.
 */

const ICE = "#e9f1f2";
const FISH = "#9fb0b8";

export type CrateLook = "plain" | "inked" | "filed";

const tubColour = (origin: Origin, { nila, gold, clay }: GamePalette) =>
  match(origin).with("hall", constant(nila)).with("shed", constant(gold)).otherwise(constant(clay));

interface CrateLife {
  text: string;
  look: CrateLook;
  readonly seed: number;
  pop: number;
  isGone: boolean;
}

export function makeCrate(id: string, origin: Origin, palette: GamePalette, textScale: number, labelY: number) {
  const { soga, paper, sage } = palette;
  const group = pickable(new THREE.Group(), { crate: id });
  const body = new THREE.Group();
  const tub = makeBlock(0.72, CRATE_TOP - 0.08, 0.72, { color: tubColour(origin, palette), halftone: 0.35 }, 0.07);
  const ice = makeBlock(0.6, 0.08, 0.6, { color: ICE, halftone: 0.15 }, 0.04);
  ice.position.y = CRATE_TOP - 0.1;
  const fishGeometry = new THREE.SphereGeometry(0.1, 10, 8);
  const fishMaterial = makeRisoMaterial({ color: FISH, halftone: 0.25, metalness: 0.3, roughness: 0.4 });
  const createMesh = (x: number, index: number) => {
    const mesh = new THREE.Mesh(fishGeometry, fishMaterial);
    mesh.scale.set(0.55, 0.45, 2);
    mesh.position.set(x, CRATE_TOP, index ? 0.04 : -0.04);
    mesh.rotation.y = index ? 0.5 : -0.4;
    return mesh;
  };
  const fish = [0.12, -0.12].map(createMesh);
  const strap = makeBlock(0.16, CRATE_TOP - 0.06, 0.78, { color: soga, halftone: 0.2 }, 0.02);
  strap.rotation.y = Math.PI / 4;
  strap.visible = false;
  addAll(body, tub, ice, ...fish, strap);
  shadowed(body);
  const style = { color: palette.ink, background: paper, border: tubColour(origin, palette), size: 0.3 };
  const tag = label(" ", style, textScale);
  tag.position.y = labelY;
  addAll(group, body, tag, hitBox(0.9, 1.1, 0.9));
  const life: CrateLife = { text: "", look: "plain", seed: Math.random() * 6, pop: 0, isGone: false };
  body.scale.setScalar(0.01);

  const setText = (text: string, look: CrateLook) => {
    if (text === life.text && look === life.look) return;
    Object.assign(life, { text, look });
    const otherwiseBorder = () => tubColour(origin, palette);
    const border = match(look).with("inked", constant(soga)).with("filed", constant(sage)).otherwise(otherwiseBorder);
    retext(tag, text, { ...style, border, color: look === "inked" ? soga : palette.ink });
    strap.visible = look === "inked";
  };

  /** Move toward the target; pop in when new, shrink when gone. */
  const tick = (deltaSeconds: number, elapsed: number, target: THREE.Vector3) => {
    const easing = 1 - Math.exp(-deltaSeconds * 12);
    group.position.lerp(target, easing);
    life.pop = Math.min(1, life.pop + deltaSeconds * 3);
    const grow = life.isGone
      ? Math.max(0.01, body.scale.x - deltaSeconds * 3)
      : 0.01 + 0.99 * (1 - (1 - life.pop) ** 3);
    body.scale.setScalar(grow);
    tag.visible = !life.isGone;
    body.position.y =
      (life.look === "filed" ? 0 : Math.sin(elapsed * 2 + life.seed) * 0.015) +
      Math.sin(Math.min(1, life.pop) * Math.PI) * 0.35;
    return life.isGone && grow <= 0.02;
  };

  const stay = () => Object.assign(life, { isGone: false, pop: 0 });
  return { id, group, setText, tick, stay, leave: () => (life.isGone = true), isGone: () => life.isGone };
}

export type CrateMesh = ReturnType<typeof makeCrate>;
