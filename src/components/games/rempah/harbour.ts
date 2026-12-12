import * as THREE from "three";
import { compact, join } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, makeTextSprite, makeToken, makeTree, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { ISLAND_R, SEA_Y, TEXT } from "./layout";
import { goodsName } from "./state";
import { fill } from "./text";
import type { HarbourSpec, Labels } from "./types";

/**
 * A harbour island: sand ring, grass top, a stilt warehouse with a pyramid
 * roof, a palm, its spice on the jetty, a spring well when it has one, its
 * name above and a tag that says what it sells. A wide invisible column makes
 * the whole island (name included) easy to click.
 */

const SAND = "#e5cf9c";
const GRASS = "#9fb57a";
const WOOD = "#a8743f";
export const NAME_Y = 1.35;

export interface HarbourView {
  id: string;
  group: THREE.Group;
  setSelected: (on: boolean) => void;
  setV: (state: "in" | "out" | "hide") => void;
  tick: (elapsed: number, index: number) => void;
}

/** Invisible but raycastable volume (the picker skips only `visible = false`). */
export const hitVolume = (radius: number, height: number) => {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  mesh.position.y = height / 2;
  mesh.userData.noFrame = true;
  return mesh;
};

const tag = (text: string, color: string, background: string, border: string, size: number) => {
  const s = makeTextSprite(text, { color, background, border, size });
  s.material.depthTest = false;
  s.renderOrder = 7;
  return s;
};

export function makeHarbour(spec: HarbourSpec, labels: Labels, palette: GamePalette, ui = 1): HarbourView {
  const group = pickable(new THREE.Group(), { harbour: spec.id });
  const body = new THREE.Group();
  const sand = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R, ISLAND_R + 0.08, 0.2, 18), makeRisoMaterial({ color: SAND, halftone: 0.35 })));
  sand.position.y = SEA_Y + 0.06;
  const grass = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R - 0.1, ISLAND_R - 0.06, 0.08, 18), makeRisoMaterial({ color: GRASS, halftone: 0.4 })));
  grass.position.y = SEA_Y + 0.2;
  const house = makeBlock(0.34, 0.26, 0.3, { color: WOOD, halftone: 0.4 }, 0.03);
  house.position.set(-0.08, 0.16, -0.12);
  const roof = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 4), makeRisoMaterial({ color: palette.soga, halftone: 0.35 })));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(-0.08, 0.55, -0.12);
  const palm = makeTree(palette.sage, palette.clay, 0.75);
  palm.position.set(0.2, 0.16, -0.2);
  body.add(sand, grass, house, roof, palm);
  if (spec.goods) {
    const token = makeToken(spec.goods);
    token.position.set(0.18, 0.16, 0.18);
    body.add(token);
  }
  if (spec.spring) {
    const well = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12), makeRisoMaterial({ color: palette.nila, emissive: palette.water, emissiveIntensity: 0.4 })));
    well.position.set(-0.24, 0.2, 0.16);
    body.add(well);
  }

  const name = tag(spec.id, palette.ink, palette.paper, palette.ink, TEXT.name * ui);
  name.position.y = NAME_Y;
  const info = compact([
    spec.goods ? goodsName(labels, spec.goods) : "",
    spec.ready ? fill(labels.tagReady, { d: spec.ready }) : "",
    spec.spring ? labels.tagSpring : "",
  ]);
  const infoTag = info.length ? tag(join(info, " · "), palette.paper, palette.nila, palette.ink, TEXT.info * ui) : null;
  if (infoTag) infoTag.position.y = NAME_Y - 0.47 * ui;
  const vIn = tag(labels.inV, palette.paper, palette.sage, palette.ink, TEXT.flag * ui);
  const vOut = tag(labels.notInV, palette.paper, palette.soga, palette.ink, TEXT.flag * ui);
  vIn.position.y = vOut.position.y = NAME_Y + 0.5 * ui;
  vIn.visible = vOut.visible = false;
  const ring = makeMarker(palette.nila, 0.6);
  ring.position.y = 0.08;
  ring.visible = false;
  group.add(body, name, vIn, vOut, ring, hitVolume(0.66, NAME_Y + 0.4 * ui), ...compact([infoTag]));
  group.position.set(spec.at[0], 0, spec.at[1]);

  return {
    id: spec.id,
    group,
    setSelected: (on) => (ring.visible = on),
    setV: (state) => {
      vIn.visible = state === "in";
      vOut.visible = state === "out";
    },
    tick: (elapsed, i) => {
      body.position.y = Math.sin(elapsed * 1.2 + i * 1.3) * 0.012;
    },
  };
}
