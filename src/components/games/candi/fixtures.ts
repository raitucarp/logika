import * as THREE from "three";
import {
  EASE,
  makeBeamMaterial,
  makeBlock,
  makeMarker,
  makeRisoMaterial,
  makeToken,
  makeWaterMaterial,
  shadowed,
} from "../engine";
import type { GamePalette, TokenKind, Tweener } from "../engine";
import { labelSprite } from "./item-view";
import { fill, itemName } from "./text";
import type { CandiLabels, Coordinate } from "./types";

const BASIN = "#8f8a7c";

/** Endless relic spring: a stone basin with its relic hovering above. */
export function makeSpring(at: Coordinate, kind: TokenKind, labels: CandiLabels, palette: GamePalette) {
  const { nila, water } = palette;
  const group = new THREE.Group();
  group.position.set(at.x, 0, at.z);
  const basin = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.2, 18), makeRisoMaterial({ color: BASIN }))
  );
  basin.position.y = 0.1;
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(0.27, 18).rotateX(-Math.PI / 2),
    makeWaterMaterial(nila, water, 1)
  );
  pool.position.y = 0.205;
  const relic = makeToken(kind);
  relic.position.y = 0.42;
  const sign = labelSprite(fill(labels.spring, { x: itemName(labels, kind) }), palette, nila, 0.22, "spring");
  sign.position.y = 1.0;
  group.add(basin, pool, relic, sign);
  return {
    group,
    frame: (elapsed: number) => {
      relic.position.y = 0.42 + Math.sin(elapsed * 2 + at.x) * 0.05;
      relic.rotation.y = elapsed * 0.7;
    },
  };
}

/**
 * Exit stairway framed by a golden gapura. Closed: a stone slab covers it.
 * Open: the slab sinks and a light beam rises.
 */
export function makeExit(at: Coordinate, labels: CandiLabels, palette: GamePalette) {
  const group = new THREE.Group();
  group.position.set(at.x, 0, at.z);
  const gold = { color: palette.gold, halftone: 0.35 };
  const createPillar = (x: number) => {
    const block = makeBlock(0.16, 1.1, 0.16, gold, 0.04);
    block.position.set(x, 0, -0.38);
    return block;
  };
  const pillars = [-0.42, 0.42].map(createPillar);
  const lintel = makeBlock(1.0, 0.14, 0.2, gold, 0.04);
  lintel.position.set(0, 1.1, -0.38);
  const pit = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2),
    makeRisoMaterial({ color: palette.night })
  );
  pit.position.y = 0.01;
  const slab = makeBlock(0.84, 0.12, 0.84, { color: "#a2967f", halftone: 0.45 }, 0.04);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 2.6, 20, 1, true), makeBeamMaterial(palette.gold));
  beam.position.y = 1.3;
  const marker = makeMarker(palette.gold, 0.46);
  marker.position.y = 0.03;
  const sign = labelSprite(labels.exitSign, palette, palette.gold, 0.26, "exit");
  sign.position.y = 1.55;
  group.add(...pillars, lintel, pit, slab, beam, marker, sign);
  beam.visible = false;
  marker.visible = false;
  return {
    group,
    setOpen: (isOpen: boolean, { to }: Tweener) => {
      beam.visible = isOpen;
      marker.visible = isOpen;
      void to(slab.position, { y: isOpen ? -0.22 : 0 }, 0.5, EASE.inOutCubic);
    },
  };
}
