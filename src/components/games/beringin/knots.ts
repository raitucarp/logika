import * as THREE from "three";
import { match } from "ts-pattern";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { TEXT } from "./layout";
import { dropObject, hitBall, label } from "./sprites";
import { constant } from "lodash-es";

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
  readonly id: string;
  readonly group: THREE.Group;
  readonly setLit: (isOn: boolean) => void;
  readonly setDimmed: (isOn: boolean) => void;
  readonly setTag: (text: string | null) => void;
  readonly tick: (deltaSeconds: number, elapsed: number) => void;
}

/** Heights of a knot's name and of its tag above the bud. */
export interface KnotPlace {
  readonly name: number;
  readonly tag: number;
}

export const knotPlace = (ui: number): KnotPlace => ({ name: 0.5, tag: 0.5 + TEXT.knot * ui + 0.08 });

interface KnotLook {
  isLit: boolean;
  isDimmed: boolean;
  grow: number;
  tag: THREE.Sprite | null;
  tagText: string;
}

export function makeKnot(
  id: string,
  text: string,
  at: THREE.Vector3,
  palette: GamePalette,
  ui: number,
  pick: Record<string, unknown> = { knot: id },
  place: KnotPlace = knotPlace(ui)
): KnotView {
  const { sage, ink, paper, gold, nila } = palette;
  const group = pickable(new THREE.Group(), pick);
  group.position.copy(at);
  const material = makeRisoMaterial({ color: sage, halftone: 0.3 });
  const bud = shadowed(new THREE.Mesh(BUD, material));
  const collar = shadowed(new THREE.Mesh(COLLAR, makeRisoMaterial({ color: BARK, halftone: 0.4 })));
  collar.rotation.x = Math.PI / 2;
  collar.position.y = -0.12;
  const name = label(text, { color: ink, background: paper, border: sage, size: TEXT.knot * ui });
  name.position.y = place.name;
  group.add(bud, collar, name, hitBall(0.46));
  const look: KnotLook = { isLit: false, isDimmed: false, grow: 0.01, tag: null, tagText: "" };
  group.scale.setScalar(look.grow);

  const paint = () => {
    const color = match(look)
      .when(constant(look.isDimmed), constant("#9a948a"))
      .when(constant(look.isLit), constant(gold))
      .otherwise(constant(sage));
    material.color.set(color);
    material.emissive.set(look.isLit ? gold : "#000000");
    material.emissiveIntensity = look.isLit ? 0.55 : 0;
  };

  const setTag = (tagText: string | null) => {
    if ((tagText ?? "") === look.tagText) return;
    look.tagText = tagText ?? "";
    if (look.tag) dropObject(look.tag);
    look.tag = null;
    if (!tagText) return;
    const tag = label(tagText, { color: paper, background: nila, border: ink, size: TEXT.tag * ui });
    tag.position.y = place.tag;
    look.tag = tag;
    group.add(tag);
  };

  return {
    id,
    group,
    setLit: (isOn) => {
      look.isLit = isOn;
      paint();
    },
    setDimmed: (isOn) => {
      look.isDimmed = isOn;
      paint();
    },
    setTag,
    tick: (deltaSeconds, elapsed) => {
      look.grow += (1 - look.grow) * (1 - Math.exp(-deltaSeconds * 7));
      const glow = look.isLit ? 1 + Math.sin(elapsed * 5) * 0.06 : 1;
      group.scale.setScalar(look.grow);
      bud.scale.setScalar(glow);
    },
  };
}

/** A successor still to grow: a pale bud on a faint twig stub, labelled with the symbol it adds. */
export function makeGhost(id: string, text: string, at: THREE.Vector3, palette: GamePalette, ui: number, nameY = 0.45) {
  const { paperDeep, inkSoft, paper, sage } = palette;
  const group = pickable(new THREE.Group(), { ghost: id });
  group.position.copy(at);
  const material = makeRisoMaterial({ color: paperDeep, transparent: true, opacity: 0.55, halftone: 0.2 });
  const bud = new THREE.Mesh(BUD, material);
  bud.scale.setScalar(0.8);
  const tag = label(text, { color: inkSoft, background: paper, border: paperDeep, size: TEXT.knot * ui });
  tag.position.y = nameY;
  group.add(bud, tag, hitBall(0.42));
  return {
    group,
    setHot: (isOn: boolean) => {
      material.opacity = isOn ? 0.95 : 0.55;
      material.color.set(isOn ? sage : paperDeep);
    },
  };
}

export type GhostView = ReturnType<typeof makeGhost>;
