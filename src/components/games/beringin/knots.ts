import * as THREE from "three";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { TEXT } from "./layout";
import { dropObject, hitBall, label } from "./sprites";

/**
 * A knot of the banyan: a round bud on a collar of bark with its name above.
 * It pops in when it grows, glows gold when a lantern hangs on it, greys when
 * it has fallen out of the tarombo, and can carry a small tag (a branch
 * number, a tick). Ghost knots are the successors a knot may still grow.
 */

const BUD = new THREE.SphereGeometry(0.21, 18, 14);
const COLLAR = new THREE.TorusGeometry(0.2, 0.05, 6, 18);
const BARK = "#7a5230";

export interface KnotView {
  id: string;
  group: THREE.Group;
  setLit: (on: boolean) => void;
  setDim: (on: boolean) => void;
  setTag: (text: string | null) => void;
  tick: (dt: number, elapsed: number) => void;
}

/** Heights of a knot's name and of its tag above the bud. */
export interface KnotPlace {
  name: number;
  tag: number;
}

export const knotPlace = (ui: number): KnotPlace => ({ name: 0.5, tag: 0.5 + TEXT.knot * ui + 0.08 });

export function makeKnot(
  id: string,
  text: string,
  at: THREE.Vector3,
  palette: GamePalette,
  ui: number,
  pick: Record<string, unknown> = { knot: id },
  place: KnotPlace = knotPlace(ui)
): KnotView {
  const group = pickable(new THREE.Group(), pick);
  group.position.copy(at);
  const mat = makeRisoMaterial({ color: palette.sage, halftone: 0.3 });
  const bud = shadowed(new THREE.Mesh(BUD, mat));
  const collar = shadowed(new THREE.Mesh(COLLAR, makeRisoMaterial({ color: BARK, halftone: 0.4 })));
  collar.rotation.x = Math.PI / 2;
  collar.position.y = -0.12;
  const name = label(text, { color: palette.ink, background: palette.paper, border: palette.sage, size: TEXT.knot * ui });
  name.position.y = place.name;
  group.add(bud, collar, name, hitBall(0.46));
  const look = { lit: false, dim: false, grow: 0.01, tag: null as THREE.Sprite | null, tagText: "" };
  group.scale.setScalar(look.grow);

  const paint = () => {
    const color = look.dim ? "#9a948a" : look.lit ? palette.gold : palette.sage;
    mat.color.set(color);
    mat.emissive.set(look.lit ? palette.gold : "#000000");
    mat.emissiveIntensity = look.lit ? 0.55 : 0;
  };

  const setTag = (tagText: string | null) => {
    if ((tagText ?? "") === look.tagText) return;
    look.tagText = tagText ?? "";
    if (look.tag) dropObject(look.tag);
    look.tag = null;
    if (!tagText) return;
    const tag = label(tagText, { color: palette.paper, background: palette.nila, border: palette.ink, size: TEXT.tag * ui });
    tag.position.y = place.tag;
    look.tag = tag;
    group.add(tag);
  };

  return {
    id,
    group,
    setLit: (on) => {
      look.lit = on;
      paint();
    },
    setDim: (on) => {
      look.dim = on;
      paint();
    },
    setTag,
    tick: (dt, elapsed) => {
      look.grow += (1 - look.grow) * (1 - Math.exp(-dt * 7));
      const glow = look.lit ? 1 + Math.sin(elapsed * 5) * 0.06 : 1;
      group.scale.setScalar(look.grow);
      bud.scale.setScalar(glow);
    },
  };
}

/** A successor still to grow: a pale bud on a faint twig stub, labelled with the symbol it adds. */
export function makeGhost(id: string, text: string, at: THREE.Vector3, palette: GamePalette, ui: number, nameY = 0.45) {
  const group = pickable(new THREE.Group(), { ghost: id });
  group.position.copy(at);
  const mat = makeRisoMaterial({ color: palette.paperDeep, transparent: true, opacity: 0.55, halftone: 0.2 });
  const bud = new THREE.Mesh(BUD, mat);
  bud.scale.setScalar(0.8);
  const tag = label(text, { color: palette.inkSoft, background: palette.paper, border: palette.paperDeep, size: TEXT.knot * ui });
  tag.position.y = nameY;
  group.add(bud, tag, hitBall(0.42));
  return {
    group,
    setHot: (on: boolean) => {
      mat.opacity = on ? 0.95 : 0.55;
      mat.color.set(on ? palette.sage : palette.paperDeep);
    },
  };
}

export type GhostView = ReturnType<typeof makeGhost>;
