import * as THREE from "three";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, makeTextSprite, makeToken, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { sized } from "./signs";
import { TEXT } from "./layout";
import type { ObjectSpecification } from "./types";

/**
 * Things that ride in the boxes: kepeng coins (numbers), small woven bakul
 * (sets that hold other things) and a pala nut (a thing with no members).
 * Each has its own silhouette and its name written above it.
 */

const BAKUL = "#c8a060";

export const disposeSprite = (sprite: THREE.Sprite) => {
  sprite.material.map?.dispose();
  sprite.material.dispose();
};

export const hitMaterial = () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

const whenBakul = () => {
  const group = new THREE.Group();
  const weave = makeRisoMaterial({ color: BAKUL, halftone: 0.5 });
  weave.side = THREE.DoubleSide;
  const wall = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.24, 14, 1, true), weave));
  wall.position.y = 0.12;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), weave);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.01;
  group.add(wall, floor);
  return group;
};
const whenPala = () => makeToken("pala");

function body(object: ObjectSpecification, palette: GamePalette): THREE.Object3D {
  const { gold, ink } = palette;
  const whenKepeng = () => {
    const group = new THREE.Group();
    const coin = shadowed(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.06, 22),
        makeRisoMaterial({ color: gold, metalness: 0.5, roughness: 0.4 })
      )
    );
    coin.position.y = 0.03;
    const hole = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, 0.08), makeRisoMaterial({ color: ink }));
    hole.position.y = 0.035;
    group.add(coin, hole);
    return group;
  };
  return match(object.look).with("kepeng", whenKepeng).with("bakul", whenBakul).with("pala", whenPala).exhaustive();
}

export interface TokenView {
  readonly group: THREE.Group;
  readonly label: THREE.Sprite;
}

/** A token with its name above; `scale` sizes it (smaller inside a basket). */
export function makeObjectToken(
  object: ObjectSpecification,
  palette: GamePalette,
  ui: number,
  scale = 1,
  labelY = 0.55,
  text: number = TEXT.small
): TokenView {
  const { ink, paper, inkSoft } = palette;
  const group = new THREE.Group();
  const node = body(object, palette);
  node.scale.setScalar(scale);
  const label = sized(
    makeTextSprite(object.name, { color: ink, background: paper, border: inkSoft, size: text * ui }),
    text
  );
  label.position.y = labelY;
  label.material.depthTest = false;
  label.renderOrder = 8;
  group.add(node, label);
  return { group, label };
}

/** A tray token: a token on a small wooden stand, with a generous click area. */
export function makeTrayToken(object: ObjectSpecification, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { token: object.id });
  const stand = makeBlock(0.72, 0.08, 0.72, { color: "#a8794c", halftone: 0.4 }, 0.06);
  const token = makeObjectToken(object, palette, 1, 1.35, 0.78);
  token.group.position.y = 0.09;
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 12), hitMaterial());
  hit.position.y = 0.55;
  group.add(stand, token.group, hit);
  return { group, token };
}
