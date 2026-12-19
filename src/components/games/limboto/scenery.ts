import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

/**
 * Lake Limboto around the gauges (never framed by the camera): animated lake
 * water, the plank boardwalk the posts stand on and the near walkway of the
 * plaques, floating fish cages (keramba) that bob on the water, stilt houses
 * with steep roofs on the far shore, green hills behind them, and the three
 * people of the story: Nenek Hadija beside the first post, Arfan in his
 * boat, and Om Ilyas on the near walkway.
 */

export interface Bounds {
  x0: number;
  x1: number;
  /** Depth of the near edge of the plaque walkway. */
  zFront: number;
}

const PLANK = "#a77c52";
const ROOF = "#6b3f26";
const NET = "#3f4d45";

function stiltHouse(palette: GamePalette) {
  const group = new THREE.Group();
  const legs = map([[-1, -1], [1, -1], [-1, 1], [1, 1]], ([sx, sz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 5), makeRisoMaterial({ color: "#5a3a22" }));
    leg.position.set(sx * 0.45, 0.25, sz * 0.32);
    return leg;
  });
  const walls = makeBlock(1.1, 0.55, 0.8, { color: palette.paperDeep, halftone: 0.3 }, 0.03);
  walls.position.y = 0.62;
  const roof = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.62, 1.4, 4, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 4), makeRisoMaterial({ color: ROOF, halftone: 0.45 })));
  roof.scale.set(1, 0.8, 1);
  roof.position.y = 1.42;
  return addAll(group, ...legs, walls, roof);
}

function fishCage(palette: GamePalette) {
  const group = new THREE.Group();
  const frame = makeBlock(1.1, 0.1, 1.1, { color: "#c9b16e", halftone: 0.35 }, 0.04);
  const net = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.85), makeRisoMaterial({ color: NET, halftone: 0.6 }));
  net.position.y = 0.08;
  const buoy = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), makeRisoMaterial({ color: palette.soga, halftone: 0.2 }));
  buoy.position.set(0.55, 0.12, 0.55);
  return addAll(group, frame, net, buoy);
}

function boat(palette: GamePalette) {
  const group = new THREE.Group();
  const hull = makeBlock(1.5, 0.22, 0.42, { color: "#6e4a2e", halftone: 0.4 }, 0.15);
  const arfan = makeFigure(palette.soga, palette.gold);
  arfan.scale.setScalar(0.8);
  arfan.position.set(0.2, 0.2, 0);
  return addAll(group, hull, arfan);
}

export function buildScenery(b: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const w = b.x1 - b.x0;
  const cx = (b.x0 + b.x1) / 2;
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(w + 40, 40).rotateX(-Math.PI / 2), makeWaterMaterial(palette.nila, palette.water, 1));
  lake.position.set(cx, -0.14, -6);
  lake.receiveShadow = true;
  const walk = makeBlock(w - 2, 0.12, 1.5, { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#8c6642" }, 0.05);
  walk.position.set(cx, -0.12, 0);
  const near = makeBlock(w - 1, 0.12, Math.max(1, b.zFront - 1.3), { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#8c6642" }, 0.05);
  near.position.set(cx, -0.14, (b.zFront + 1.3) / 2);
  const cages = map([b.x0 + 1.6, cx - 1.2, b.x1 - 2.4], (x, i) => {
    const c = fishCage(palette);
    c.position.set(x, -0.1, -2.3 - (i % 2) * 0.8);
    return c;
  });
  const houses = map([b.x0 + 0.8, cx + 1.8, b.x1 - 0.6], (x, i) => {
    const h = stiltHouse(palette);
    h.position.set(x, -0.1, -5 - (i % 2) * 0.9);
    h.rotation.y = (i - 1) * 0.15;
    return h;
  });
  const hills = map([[b.x0 - 1, 3.4, 3], [cx + 2, 4.2, 3.6], [b.x1 + 2, 3, 2.6]], ([x, h, r]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 16), makeRisoMaterial({ color: palette.sage, halftone: 0.5 }));
    hill.position.set(x, h / 2 - 0.2, -10);
    return hill;
  });
  const trees = map([b.x0 + 0.3, b.x1 - 1.2, cx - 3], (x, i) => {
    const t = makeTree(palette.sage, "#5e3720", 1.2 + (i % 2) * 0.3);
    t.position.set(x, -0.1, -6.6);
    return t;
  });
  const skiff = boat(palette);
  skiff.position.set(b.x1 - 1.2, -0.08, -1.4);
  skiff.rotation.y = 0.5;
  const hadija = makeFigure(palette.nila, palette.paper);
  hadija.position.set(b.x0 + 2.1, 0, 0.3);
  const ilyas = makeFigure(palette.inkSoft, palette.clay);
  ilyas.position.set(b.x1 - 1.4, -0.05, (b.zFront + 1.3) / 2);
  [hadija, ilyas].forEach((f) => f.scale.setScalar(0.85));
  addAll(group, lake, walk, near, ...cages, ...houses, ...hills, ...trees, skiff, hadija, ilyas);

  const tick = (elapsed: number) => {
    cages.forEach((c, i) => {
      c.position.y = -0.1 + Math.sin(elapsed * 1.1 + i * 1.7) * 0.03;
      c.rotation.y = Math.sin(elapsed * 0.3 + i) * 0.05;
    });
    skiff.position.y = -0.08 + Math.sin(elapsed * 1.3) * 0.03;
    skiff.rotation.z = Math.sin(elapsed * 0.9) * 0.04;
    hadija.rotation.y = 0.5 + Math.sin(elapsed * 0.5) * 0.3;
    ilyas.rotation.y = -2.4 + Math.sin(elapsed * 0.6 + 1) * 0.3;
  };
  return { group, tick };
}
