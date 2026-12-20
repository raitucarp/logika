import * as THREE from "three";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { signSprite, twoLineSign } from "./signs";
import { FACE, TEXT } from "./layout";
import { hitMaterial } from "./tokens";
import type { Labels, Station } from "./types";

/**
 * The other places on the pendapa floor: the reject basket ("Tolak"), the
 * acceptance cloth ("Terima"), the bench for boxes both archives keep, and
 * the ornate chest of all memberships that must never be built.
 */

const hitBox = (width: number, height: number, depth: number) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), hitMaterial());
  mesh.position.y = height / 2;
  return mesh;
};

function rejectBasket(palette: GamePalette) {
  const weave = makeRisoMaterial({ color: "#a77d47", halftone: 0.5 });
  weave.side = THREE.DoubleSide;
  const wall = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.42, 18, 1, true), weave));
  wall.position.y = 0.21;
  const cross = makeRisoMaterial({ color: palette.soga, halftone: 0.2 });
  const createBar = (angle: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.08), cross);
    mesh.position.y = 0.44;
    mesh.rotation.y = angle;
    return mesh;
  };
  const bars = [Math.PI / 4, -Math.PI / 4].map(createBar);
  return [wall, ...bars];
}

function acceptCloth(palette: GamePalette) {
  const { sage, nila } = palette;
  const cloth = makeBlock(1.0, 0.05, 0.8, { color: sage, halftone: 0.35 }, 0.06);
  cloth.rotation.y = FACE;
  const stamp = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.26, 14), makeRisoMaterial({ color: nila }))
  );
  stamp.position.y = 0.18;
  return [cloth, stamp];
}

function bench(palette: GamePalette) {
  const top = makeBlock(1.3, 0.1, 0.5, { color: "#9c6b3f", halftone: 0.4 }, 0.05);
  top.position.y = 0.32;
  const createLeg = (x: number) => {
    const block = makeBlock(0.12, 0.32, 0.4, { color: palette.ink, halftone: 0.3 }, 0.03);
    block.position.x = x;
    return block;
  };
  const legs = [-0.5, 0.5].map(createLeg);
  const group = new THREE.Group();
  group.rotation.y = FACE;
  group.add(top, ...legs);
  return [group];
}

export type FloorStation = Exclude<Station, "kiri" | "kanan">;

export function makeStation(id: FloorStation, labels: Labels, palette: GamePalette) {
  const { soga, sage, nila, paper } = palette;
  const { tolakSign, terimaSign, benchSign } = labels;
  const group = pickable(new THREE.Group(), { station: id });
  const look = {
    tolak: { parts: rejectBasket, text: tolakSign, background: soga },
    terima: { parts: acceptCloth, text: terimaSign, background: sage },
    both: { parts: bench, text: benchSign, background: nila },
  }[id];
  const parts = look.parts(palette);
  const sign = signSprite(look.text, palette, look.background, paper, TEXT.sign);
  sign.position.y = 1.0;
  group.add(...parts, hitBox(1.3, 1.0, 1.3), sign);
  return group;
}

/** The chest of all memberships: grand, gilded, its lid ajar and nothing ever enough to fill it. */
export function makeGrandChest(labels: Labels, palette: GamePalette) {
  const { gold, night, paper } = palette;
  const group = pickable(new THREE.Group(), { grand: true });
  const inner = new THREE.Group();
  inner.rotation.y = FACE;
  const body = makeBlock(1.2, 0.6, 0.8, { color: "#5a2f1c", halftone: 0.4 }, 0.08);
  const band = makeBlock(1.26, 0.1, 0.86, { color: gold, metalness: 0.5, halftone: 0.2 }, 0.04);
  band.position.y = 0.3;
  const lid = makeBlock(1.24, 0.14, 0.84, { color: gold, metalness: 0.5, halftone: 0.2 }, 0.06);
  lid.position.set(0, 0.62, -0.25);
  lid.rotation.x = -0.6;
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 0.6),
    makeRisoMaterial({ color: night, emissive: night, emissiveIntensity: 0.6 })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.61;
  inner.add(body, band, lid, glow, hitBox(1.4, 1.1, 1.0));
  // Its long name goes on two lines, so the sign stays within the chest's own column.
  const sign = twoLineSign(labels.grandSign, palette, night, paper, TEXT.sign);
  group.add(inner, sign);
  return { group, lid, sign, top: () => group.position.clone().setY(1.0) };
}
