import * as THREE from "three";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { signSprite } from "./hall";
import { FACE, GRAND, STATION_AT, TEXT } from "./layout";
import { hitMaterial } from "./tokens";
import type { Labels, Station } from "./types";

/**
 * The other places on the pendapa floor: the reject basket ("Tolak"), the
 * acceptance cloth ("Terima"), the bench for boxes both archives keep, and
 * the ornate chest of all memberships that must never be built.
 */

const hitBox = (w: number, h: number, d: number) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMaterial());
  m.position.y = h / 2;
  return m;
};

function rejectBasket(palette: GamePalette) {
  const weave = makeRisoMaterial({ color: "#a77d47", halftone: 0.5 });
  weave.side = THREE.DoubleSide;
  const wall = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.42, 18, 1, true), weave));
  wall.position.y = 0.21;
  const cross = makeRisoMaterial({ color: palette.soga, halftone: 0.2 });
  const bars = [Math.PI / 4, -Math.PI / 4].map((r) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.08), cross);
    b.position.y = 0.44;
    b.rotation.y = r;
    return b;
  });
  return [wall, ...bars];
}

function acceptCloth(palette: GamePalette) {
  const cloth = makeBlock(1.0, 0.05, 0.8, { color: palette.sage, halftone: 0.35 }, 0.06);
  cloth.rotation.y = FACE;
  const stamp = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.26, 14), makeRisoMaterial({ color: palette.nila })));
  stamp.position.y = 0.18;
  return [cloth, stamp];
}

function bench(palette: GamePalette) {
  const top = makeBlock(1.3, 0.1, 0.5, { color: "#9c6b3f", halftone: 0.4 }, 0.05);
  top.position.y = 0.32;
  const legs = [-0.5, 0.5].map((x) => {
    const l = makeBlock(0.12, 0.32, 0.4, { color: palette.ink, halftone: 0.3 }, 0.03);
    l.position.x = x;
    return l;
  });
  const g = new THREE.Group();
  g.rotation.y = FACE;
  g.add(top, ...legs);
  return [g];
}

export type FloorStation = Exclude<Station, "kiri" | "kanan">;

export function makeStation(id: FloorStation, labels: Labels, palette: GamePalette, ui: number) {
  const group = pickable(new THREE.Group(), { station: id });
  const look = {
    tolak: { parts: rejectBasket, text: labels.tolakSign, bg: palette.soga },
    terima: { parts: acceptCloth, text: labels.terimaSign, bg: palette.sage },
    both: { parts: bench, text: labels.benchSign, bg: palette.nila },
  }[id];
  const parts = look.parts(palette);
  const sign = signSprite(look.text, palette, look.bg, palette.paper, TEXT.sign * ui);
  sign.position.y = 1.0;
  group.add(...parts, hitBox(1.3, 1.0, 1.3), sign);
  group.position.copy(STATION_AT[id]);
  return group;
}

/** The chest of all memberships: grand, gilded, its lid ajar and nothing ever enough to fill it. */
export function makeGrandChest(labels: Labels, palette: GamePalette, ui: number) {
  const group = pickable(new THREE.Group(), { grand: true });
  const inner = new THREE.Group();
  inner.rotation.y = FACE;
  const body = makeBlock(1.2, 0.6, 0.8, { color: "#5a2f1c", halftone: 0.4 }, 0.08);
  const band = makeBlock(1.26, 0.1, 0.86, { color: palette.gold, metalness: 0.5, halftone: 0.2 }, 0.04);
  band.position.y = 0.3;
  const lid = makeBlock(1.24, 0.14, 0.84, { color: palette.gold, metalness: 0.5, halftone: 0.2 }, 0.06);
  lid.position.set(0, 0.62, -0.25);
  lid.rotation.x = -0.6;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6), makeRisoMaterial({ color: palette.night, emissive: palette.night, emissiveIntensity: 0.6 }));
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.61;
  inner.add(body, band, lid, glow, hitBox(1.4, 1.1, 1.0));
  const sign = signSprite(labels.grandSign, palette, palette.night, palette.paper, TEXT.sign * ui);
  sign.position.y = 1.35;
  group.add(inner, sign);
  group.position.copy(GRAND);
  return { group, lid, top: () => GRAND.clone().setY(1.0) };
}
