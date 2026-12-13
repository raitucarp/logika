import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The alaman of Huta Hariara (site frame): a grassy yard on a clay plinth,
 * Lake Toba glittering behind the banyan, two rumah bolon with saddle roofs
 * on the left, trees and stones. Scenery is never framed (it may be cropped).
 */

const GRASS = "#b5c38a";
const SHORE = "#d9c9a0";
const WOOD = "#6e4628";

/** A rumah bolon: a house on stilts under a tall saddle roof with upswept ends, painted gorga on the gable. */
function rumahBolon(palette: GamePalette) {
  const group = new THREE.Group();
  const stiltGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6);
  const stiltMat = makeRisoMaterial({ color: WOOD });
  const stilts = map(
    [
      [-0.45, -0.25],
      [0.45, -0.25],
      [-0.45, 0.25],
      [0.45, 0.25],
    ],
    ([x, z]) => {
      const s = shadowed(new THREE.Mesh(stiltGeo, stiltMat));
      s.position.set(x, 0.25, z);
      return s;
    }
  );
  const body = makeBlock(1.1, 0.45, 0.7, { color: palette.soga, halftone: 0.4 }, 0.04);
  body.position.y = 0.5;
  const gorga = makeBlock(1.14, 0.08, 0.74, { color: palette.paper, halftone: 0.2 }, 0.02);
  gorga.position.y = 0.78;
  const roof = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.5, 3, 1), makeRisoMaterial({ color: palette.ink, halftone: 0.5 })));
  roof.rotation.set(0, 0, Math.PI / 2);
  roof.scale.set(1, 1, 0.75);
  roof.position.y = 1.18;
  group.add(body, gorga, roof, ...stilts);
  return group;
}

/** `front`: a tree at the front-left corner (left out when the papan stands in front of the tray). */
export function buildScenery(x0: number, x1: number, z1: number, palette: GamePalette, front = true) {
  const group = new THREE.Group();
  const [z0, lakeZ] = [-4.4, -1.7];
  const plinth = makeBlock(x1 - x0 + 0.3, 0.5, z1 - z0 + 0.3, { color: palette.clay, halftone: 0.45 }, 0.15);
  plinth.position.set((x0 + x1) / 2, -1.0, (z0 + z1) / 2);
  const grass = makeBlock(x1 - x0, 0.5, z1 - lakeZ, { color: GRASS, halftone: 0.4 }, 0.12);
  grass.position.set((x0 + x1) / 2, -0.5, (lakeZ + z1) / 2);
  const shore = makeBlock(x1 - x0, 0.42, 0.5, { color: SHORE, halftone: 0.3 }, 0.08);
  shore.position.set((x0 + x1) / 2, -0.5, lakeZ - 0.2);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, lakeZ - z0 - 0.4), makeWaterMaterial(palette.nila, palette.water, 0.95));
  lake.rotation.x = -Math.PI / 2;
  lake.position.set((x0 + x1) / 2, -0.14, (z0 + lakeZ - 0.4) / 2);
  const houses = map([0, 1], (i) => {
    const h = rumahBolon(palette);
    h.position.set(x0 + 0.9 + i * 1.5, 0, -1.0 + i * 0.25);
    return h;
  });
  const trees = map(
    [
      [x1 - 0.7, -1.1, 1.3],
      [x1 - 1.6, -1.3, 1.05],
      ...(front ? [[x0 + 0.6, z1 - 0.6, 1.0]] : []),
    ],
    ([x, z, h]) => {
      const t = makeTree(palette.sage, palette.clay, h);
      t.position.set(x, 0, z);
      return t;
    }
  );
  const stoneGeo = new THREE.DodecahedronGeometry(0.16, 0);
  const stoneMat = makeRisoMaterial({ color: "#9a958c", halftone: 0.5 });
  const stones = map([-0.9, -0.6, 0.7, 1.0], (x, i) => {
    const s = shadowed(new THREE.Mesh(stoneGeo, stoneMat));
    s.position.set(x, 0.05, 0.55 + (i % 2) * 0.2);
    s.scale.set(1, 0.6, 1);
    return s;
  });
  group.add(plinth, grass, shore, lake, ...houses, ...trees, ...stones);
  return { group };
}
