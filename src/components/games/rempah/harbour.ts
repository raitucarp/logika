import * as THREE from "three";
import { compact, forEach, includes, join, map, uniq, without } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, makeTextSprite, makeToken, makeTree, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { screenRight } from "./frame";
import { ISLAND_R, SEA_Y, TEXT } from "./layout";
import { goodsName } from "./state";
import { fill } from "./text";
import type { HarbourSpec, Labels } from "./types";

/**
 * A harbour island: sand ring, grass top, a stilt warehouse with a pyramid
 * roof, a palm, its spice on the jetty, a spring well when it has one, its
 * name above (or below, when a neighbour sits behind it) and a tag that says
 * what it sells. A low invisible column makes the island easy to click; the
 * signs are clickable too.
 */

const SAND = "#e5cf9c";
const GRASS = "#9fb57a";
const WOOD = "#a8743f";
/** Screen offsets: the name centre above the island, the island top (roof) and its front edge. */
const NAME_UP = 1.1;
const ROOF_UP = 0.62;
const FRONT_DOWN = 0.36;
/** Names shrink a little on tall screens, where the sea is narrow. */
const TALL_NAME = 0.85;

export interface HarbourView {
  readonly id: string;
  readonly group: THREE.Group;
  readonly setSelected: (isOn: boolean) => void;
  readonly setV: (state: "in" | "out" | "hide") => void;
  /** Resizes the signs for a text scale and hangs them above or below the island. */
  readonly setUi: (ui: number, isBelow: boolean, shift?: number, isTallScreen?: boolean) => void;
  /** The name and tag lines, and the V flags (shown in the ledger-copying task only), for placement checks. */
  readonly signs: () => THREE.Sprite[];
  readonly flags: THREE.Sprite[];
  readonly tick: (elapsed: number, index: number) => void;
}

/** Invisible but raycastable volume (the picker skips only `visible = false`). */
export const hitVolume = (radius: number, height: number) => {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = height / 2;
  return mesh;
};

const tag = (text: string, color: string, background: string, border: string, size: number) => {
  const sprite = makeTextSprite(text, { color, background, border, size });
  sprite.material.depthTest = false;
  sprite.renderOrder = 7;
  return sprite;
};

/** World height per screen unit upwards (the camera foreshortens verticals). */
const UPW = Math.sqrt(6) / 2;

export function makeHarbour(spec: HarbourSpec, labels: Labels, palette: GamePalette): HarbourView {
  const { soga, sage, clay, nila, water, ink, paper } = palette;
  const { tagReady, tagSpring, inV, notInV } = labels;
  const { id, goods, spring } = spec;
  const group = pickable(new THREE.Group(), { harbour: id });
  const body = new THREE.Group();
  const sand = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R, ISLAND_R + 0.08, 0.2, 18), makeRisoMaterial({ color: SAND, halftone: 0.35 })));
  sand.position.y = SEA_Y + 0.06;
  const grass = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R - 0.1, ISLAND_R - 0.06, 0.08, 18), makeRisoMaterial({ color: GRASS, halftone: 0.4 })));
  grass.position.y = SEA_Y + 0.2;
  const house = makeBlock(0.34, 0.26, 0.3, { color: WOOD, halftone: 0.4 }, 0.03);
  house.position.set(-0.08, 0.16, -0.12);
  const roof = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 4), makeRisoMaterial({ color: soga, halftone: 0.35 })));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(-0.08, 0.55, -0.12);
  const palm = makeTree(sage, clay, 0.75);
  palm.position.set(0.2, 0.16, -0.2);
  body.add(sand, grass, house, roof, palm);
  if (goods) {
    const token = makeToken(goods);
    token.position.set(0.18, 0.16, 0.18);
    body.add(token);
  }
  if (spring) {
    const well = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12), makeRisoMaterial({ color: nila, emissive: water, emissiveIntensity: 0.4 })));
    well.position.set(-0.24, 0.2, 0.16);
    body.add(well);
  }

  const name = tag(id, ink, paper, ink, TEXT.name);
  const ready = spec.ready ? fill(tagReady, { d: spec.ready }) : "";
  const info = compact([goods ? goodsName(labels, goods) : "", ready, spring ? tagSpring : ""]);
  const infoTag = (text: string) => tag(text, paper, nila, ink, TEXT.info);
  const wide = info.length ? [infoTag(join(info, " · "))] : [];
  // Tall screens: a tag of three facts breaks in two lines (the ready day under the rest).
  const tall = ready && info.length > 1 ? map([join(without(info, ready), " · "), ready], infoTag) : wide;
  const vIn = tag(inV, paper, sage, ink, TEXT.flag);
  const vOut = tag(notInV, paper, soga, ink, TEXT.flag);
  vIn.visible = vOut.visible = false;
  const ring = makeMarker(nila, 0.6);
  ring.position.y = 0.08;
  ring.visible = false;
  const hit = hitVolume(0.62, 0.8);
  group.add(body, name, vIn, vOut, ring, hit, ...uniq([...wide, ...tall]));
  group.position.set(spec.at[0], 0, spec.at[1]);
  const signs = map(uniq([name, ...wide, ...tall, vIn, vOut]), (sprite) => ({ s: sprite, base: sprite.scale.clone() }));
  const shown = { infos: wide };
  /**
   * The name with the V flag right of it, the tag under them: over the roof,
   * or in front of the island (the signs ignore depth, so they show over the
   * water), moved `shift` screen units sideways when a neighbour is in the
   * way. On `tallScreen`s the name is a little smaller and long tags break.
   * Half heights plus a hair of gap.
   */
  const setUi = (ui: number, isBelow: boolean, shift = 0, isTallScreen = false) => {
    const nameK = isTallScreen ? TALL_NAME : 1;
    shown.infos = isTallScreen ? tall : wide;
    forEach(uniq([...wide, ...tall]), (sprite) => {
      sprite.visible = includes(shown.infos, sprite);
    });
    forEach(signs, ({ s, base }) => s.scale.copy(base).multiplyScalar(s === name ? ui * nameK : ui));
    const [n, i, gap] = [(TEXT.name / 2) * ui * nameK, (TEXT.info / 2) * ui, 0.03 * ui];
    const at = isBelow ? -(FRONT_DOWN + n) : Math.max(NAME_UP, ROOF_UP + gap + shown.infos.length * (2 * i + gap) + n);
    name.position.copy(screenRight(shift)).setY(at * UPW);
    forEach(shown.infos, ({ position }, index) => position.copy(screenRight(shift)).setY((at - n - gap - i - index * (2 * i + gap)) * UPW));
    forEach([vIn, vOut], ({ position, scale }) => position.copy(screenRight(shift + (name.scale.x + scale.x) / 2 + gap)).setY(at * UPW));
  };
  setUi(1, false);

  return {
    id,
    group,
    setSelected: (isOn) => (ring.visible = isOn),
    setUi,
    signs: () => [name, ...shown.infos],
    flags: [vIn, vOut],
    setV: (state) => {
      vIn.visible = state === "in";
      vOut.visible = state === "out";
    },
    tick: (elapsed, index) => {
      body.position.y = Math.sin(elapsed * 1.2 + index * 1.3) * 0.012;
    },
  };
}
