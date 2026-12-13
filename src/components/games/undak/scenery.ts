import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTextSprite, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Extents, Grid } from "./layout";

/**
 * The hillside around the punden (site frame): a grassy hill on a clay
 * plinth, a paved yard in front of the first terrace, a lotus pond, trees and
 * two torches whose flames flicker beside the stair. Phones get only the
 * hill and the yard under the stacked composition (`ground`).
 */

/** Hill area and yard paving (x0..x1, z0..z1) in the site frame. */
export interface Ground {
  hill: [number, number, number, number];
  yard: [number, number, number, number];
}

const GRASS = "#b7c48c";
const PAVING = "#d8c8a4";
const WOOD = "#8a5a36";

/** Text painted flat on the ground, reading left to right on screen. */
export function floorText(text: string, color: string, size: number) {
  const sprite = makeTextSprite(text, { color, size });
  const texture = sprite.material.map;
  sprite.material.dispose();
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(sprite.scale.x, sprite.scale.y),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  );
  plane.rotation.x = -Math.PI / 2;
  plane.renderOrder = 2;
  return plane;
}

function torch(palette: GamePalette) {
  const group = new THREE.Group();
  const pole = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.9, 6), makeRisoMaterial({ color: WOOD })));
  pole.position.y = 0.45;
  const bowl = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.1, 8), makeRisoMaterial({ color: palette.ink })));
  bowl.position.y = 0.92;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.24, 8),
    makeRisoMaterial({ color: palette.gold, emissive: palette.gold, emissiveIntensity: 0.9, halftone: 0.1 })
  );
  flame.position.y = 1.08;
  group.add(pole, bowl, flame);
  return { group, flame };
}

function hillOf([x0, x1, z0, z1]: Ground["hill"], [y0, y1, w0, w1]: Ground["yard"], palette: GamePalette) {
  const plinth = makeBlock(x1 - x0 + 0.2, 0.5, z1 - z0 + 0.2, { color: palette.clay, halftone: 0.45 }, 0.15);
  plinth.position.set((x0 + x1) / 2, -0.95, (z0 + z1) / 2);
  const hill = makeBlock(x1 - x0, 0.5, z1 - z0, { color: GRASS, halftone: 0.4 }, 0.12);
  hill.position.set((x0 + x1) / 2, -0.5, (z0 + z1) / 2);
  const yard = makeBlock(y1 - y0, 0.06, w1 - w0, { color: PAVING, halftone: 0.3, grid: true }, 0.05);
  yard.position.set((y0 + y1) / 2, -0.04, (w0 + w1) / 2);
  return [plinth, hill, yard];
}

export function buildScenery(ext: Extents, palette: GamePalette, yardSign: string, g: Grid, ground?: Ground) {
  const group = new THREE.Group();
  if (ground) {
    group.add(...hillOf(ground.hill, ground.yard, palette));
    return { group, tick: () => undefined };
  }
  const [z0, z1] = [ext.backZ - 1.1, g.yardZ + 1.9];
  const [plinth, hill, yard] = hillOf([ext.lontarX - 1.6, ext.gongX + 1.3, z0, z1], [-ext.length / 2 - 0.8, ext.length / 2 + 0.8, g.yardZ - 0.6, g.yardZ + 1.7], palette);

  const pond = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), makeWaterMaterial(palette.nila, palette.water, 0.94));
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(ext.lontarX + 0.2, 0.012, ext.backZ + 0.9);
  const rim = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 6, 28), makeRisoMaterial({ color: PAVING, halftone: 0.3 })));
  rim.rotation.x = -Math.PI / 2;
  rim.position.copy(pond.position);

  const trees = map(
    [
      [ext.lontarX - 0.6, ext.backZ - 0.3, 1.3],
      [ext.gongX + 0.3, ext.backZ - 0.2, 1.4],
      [ext.gongX + 0.6, ext.backZ + 1.6, 1.05],
      [-ext.length / 2 - 1.0, ext.backZ - 0.5, 1.15],
      [ext.length / 2 + 0.7, ext.backZ - 0.6, 1.2],
    ],
    ([x, z, h]) => {
      const t = makeTree(palette.sage, palette.clay, h);
      t.position.set(x, 0, z);
      return t;
    }
  );
  const torches = map([-1, 1], (side) => {
    const t = torch(palette);
    t.group.position.set(side * (ext.length / 2 + 0.3), 0, 0.75);
    return t;
  });
  const sign = floorText(yardSign, palette.inkSoft, 0.34);
  sign.position.set(0, 0.03, z1 - 0.32);
  group.add(plinth, hill, yard, pond, rim, sign, ...trees, ...map(torches, "group"));

  const tick = (elapsed: number) =>
    torches.forEach((t, i) => {
      const k = 1 + Math.sin(elapsed * 9 + i * 2.1) * 0.12 + Math.sin(elapsed * 23 + i) * 0.05;
      t.flame.scale.set(1, k, 1);
    });
  return { group, tick };
}
