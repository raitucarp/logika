import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeToken, shadowed } from "../engine";
import type { GamePalette, TokenKind } from "../engine";
import { makeSack, WOOD, WOOD_LIGHT } from "./pieces";

type Kind =
  | "pala"
  | "cengkih"
  | "kayumanis"
  | "lada"
  | "bunga-lawang"
  | "kunyit"
  | "belimbing"
  | "manggis"
  | "rambutan"
  | "mangga";

const createSpoke = (index: number) => {
  const holder = new THREE.Group();
  holder.rotation.z = (index * Math.PI) / 4;
  const spoke = makeBlock(0.06, 0.9, 0.06, { color: WOOD, halftone: 0.3 }, 0.02);
  const paddle = makeBlock(0.34, 0.08, 0.36, { color: WOOD, halftone: 0.3 }, 0.02);
  paddle.position.y = 0.92;
  holder.add(spoke, paddle);
  return holder;
};

/** The water wheel: rim, spokes and paddles, turning about the site z axis. */
export function makeWheel(palette: GamePalette) {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  const wood = makeRisoMaterial({ color: WOOD_LIGHT, halftone: 0.35 });
  const rim = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 8, 32), wood));
  const hub = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 10), makeRisoMaterial({ color: palette.soga }))
  );
  hub.rotation.x = Math.PI / 2;
  const spokes = times(8, createSpoke);
  spin.add(rim, hub, ...spokes);
  group.add(spin);
  return { group, spin };
}

const createToken = (kind: Kind, index: number) => {
  const token = makeToken(kind);
  token.position.set(-0.5 + index * 0.45, 0.2, 0);
  return token;
};

/** A jukung (dugout canoe) with a load: sacks of padi or market fruit. */
export function makeJukung(palette: GamePalette, load: "sacks" | TokenKind[]) {
  const group = new THREE.Group();
  const hull = makeBlock(1.9, 0.22, 0.5, { color: "#5b3a22", halftone: 0.35 }, 0.2);
  const createSack = (index: number) => {
    const sack = makeSack(palette);
    sack.position.set(-0.55 + index * 0.5, 0.18, 0);
    sack.scale.setScalar(0.8);
    return sack;
  };
  const items = load === "sacks" ? times(3, createSack) : map(load, createToken);
  group.add(hull, ...items);
  return group;
}
