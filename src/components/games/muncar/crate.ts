import * as THREE from "three";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Origin } from "./board";
import { CRATE_TOP } from "./plan";
import { hitBox, label, retext } from "./sprites";
import { addAll } from "@/lib/three-add";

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

const tubColour = (origin: Origin, palette: GamePalette) =>
  origin === "hall" ? palette.nila : origin === "shed" ? palette.gold : palette.clay;

export function makeCrate(id: string, origin: Origin, palette: GamePalette, k: number, labelY: number) {
  const group = pickable(new THREE.Group(), { crate: id });
  const body = new THREE.Group();
  const tub = makeBlock(0.72, CRATE_TOP - 0.08, 0.72, { color: tubColour(origin, palette), halftone: 0.35 }, 0.07);
  const ice = makeBlock(0.6, 0.08, 0.6, { color: ICE, halftone: 0.15 }, 0.04);
  ice.position.y = CRATE_TOP - 0.1;
  const fishGeo = new THREE.SphereGeometry(0.1, 10, 8);
  const fishMat = makeRisoMaterial({ color: FISH, halftone: 0.25, metalness: 0.3, roughness: 0.4 });
  const fish = [0.12, -0.12].map((x, i) => {
    const f = new THREE.Mesh(fishGeo, fishMat);
    f.scale.set(0.55, 0.45, 2);
    f.position.set(x, CRATE_TOP, i ? 0.04 : -0.04);
    f.rotation.y = i ? 0.5 : -0.4;
    return f;
  });
  const strap = makeBlock(0.16, CRATE_TOP - 0.06, 0.78, { color: palette.soga, halftone: 0.2 }, 0.02);
  strap.rotation.y = Math.PI / 4;
  strap.visible = false;
  addAll(body, tub, ice, ...fish, strap);
  shadowed(body);
  const style = { color: palette.ink, background: palette.paper, border: tubColour(origin, palette), size: 0.3 };
  const tag = label(" ", style, k);
  tag.position.y = labelY;
  addAll(group, body, tag, hitBox(0.9, 1.1, 0.9));
  const life = { text: "", look: "plain" as CrateLook, seed: Math.random() * 6, pop: 0, gone: false };
  body.scale.setScalar(0.01);

  const setText = (text: string, look: CrateLook) => {
    if (text === life.text && look === life.look) return;
    Object.assign(life, { text, look });
    const border = look === "inked" ? palette.soga : look === "filed" ? palette.sage : tubColour(origin, palette);
    retext(tag, text, { ...style, border, color: look === "inked" ? palette.soga : palette.ink });
    strap.visible = look === "inked";
  };

  /** Move toward the target; pop in when new, shrink when gone. */
  const tick = (dt: number, elapsed: number, target: THREE.Vector3) => {
    const f = 1 - Math.exp(-dt * 12);
    group.position.lerp(target, f);
    life.pop = Math.min(1, life.pop + dt * 3);
    const grow = life.gone ? Math.max(0.01, body.scale.x - dt * 3) : 0.01 + 0.99 * (1 - (1 - life.pop) ** 3);
    body.scale.setScalar(grow);
    tag.visible = !life.gone;
    body.position.y = (life.look === "filed" ? 0 : Math.sin(elapsed * 2 + life.seed) * 0.015) + Math.sin(Math.min(1, life.pop) * Math.PI) * 0.35;
    return life.gone && grow <= 0.02;
  };

  const stay = () => Object.assign(life, { gone: false, pop: 0 });
  return { id, group, setText, tick, stay, leave: () => (life.gone = true), isGone: () => life.gone };
}

export type CrateMesh = ReturnType<typeof makeCrate>;
