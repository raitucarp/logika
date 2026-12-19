import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import type { ScreenBox } from "./frame";

/**
 * The carpenters' yard around the pieces (never framed by the camera): red
 * earth, a finished tongkonan on stilts behind the floor with its boat-like
 * saddle roof and a post of buffalo horns, a rice barn (alang) across the
 * yard, bamboo clumps, trees and grey karst hills, and the three people of
 * the story: Ne' Lai the master carpenter on the left, Rante the apprentice
 * on the right, Ambe Tandi in front, still holding his measuring stick.
 */

const EARTH = "#b9875a";
const WOOD = "#4a3020";
const ROOF = "#3d3a33";
const KARST = "#8d9188";

function roof(width: number, depth: number) {
  const shape = new THREE.Shape();
  const w = width / 2;
  shape.moveTo(-w, 0.95);
  shape.quadraticCurveTo(0, -0.85, w, 0.95);
  shape.lineTo(w + 0.15, 1.15);
  shape.quadraticCurveTo(0, -0.05, -w - 0.15, 1.15);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geometry.translate(0, 0, -depth / 2);
  return shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color: ROOF, halftone: 0.45 })));
}

/** A house on stilts with a saddle roof; `horns` adds the post of buffalo horns in front. */
function house(scale: number, wall: string, hasHorns: boolean, palette: GamePalette) {
  const { ink, paper } = palette;
  const group = new THREE.Group();
  const stilts = map([-0.9, 0, 0.9], (x) => map([-0.45, 0.45], (z) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1, 8), makeRisoMaterial({ color: WOOD, halftone: 0.4 }));
    mesh.position.set(x, 0.5, z);
    return mesh;
  })).flat();
  const body = makeBlock(2, 0.8, 1.1, { color: wall, halftone: 0.35 }, 0.04);
  body.position.y = 1;
  const band = makeBlock(2.04, 0.1, 1.14, { color: ink, halftone: 0.2 }, 0.02);
  band.position.y = 1.55;
  const top = roof(3.4, 1.6);
  top.position.y = 1.85;
  addAll(group, ...stilts, body, band, top);
  if (hasHorns) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8), makeRisoMaterial({ color: WOOD, halftone: 0.4 }));
    post.position.set(0.55, 0.85, 0.7);
    const set = map(range(4), (index) => {
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(0.2 - index * 0.015, 0.035, 6, 14, Math.PI), makeRisoMaterial({ color: paper, halftone: 0.3 }));
      mesh.position.set(0.55, 0.75 + index * 0.22, 0.76);
      return mesh;
    });
    addAll(group, post, ...set);
  }
  group.scale.setScalar(scale);
  return shadowed(group);
}

function bamboo(palette: GamePalette) {
  const group = new THREE.Group();
  const stems = map(range(5), (index) => {
    const height = 2 + (index % 3) * 0.5;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, height, 6), makeRisoMaterial({ color: palette.sage, halftone: 0.4 }));
    mesh.position.set(Math.cos(index * 2.4) * 0.25, height / 2, Math.sin(index * 2.4) * 0.25);
    mesh.rotation.z = Math.cos(index * 1.7) * 0.12;
    return mesh;
  });
  return shadowed(addAll(group, ...stems));
}

export function buildScenery(box: ScreenBox, palette: GamePalette) {
  const { soga, clay, sage, ink, nila, paper } = palette;
  const { sx1, sx0 } = box;
  const group = new THREE.Group();
  const width = sx1 - sx0;
  const back = -4.2;
  const ground = makeBlock(width + 22, 0.3, 26, { color: EARTH, halftone: 0.35, hasGrid: false }, 0.2);
  ground.position.set(0, -0.48, 1);
  const home = house(1.1, soga, true, palette);
  home.position.set(sx0 + 1.6, -0.02, back - 0.8);
  const barn = house(0.7, clay, false, palette);
  barn.position.set(sx1 - 1.2, -0.02, back);
  const hills = map([-0.3, 0.15, 0.5], (f, index) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.ConeGeometry(1.8 + index * 0.4, 3.2 + index * 0.6, 7), makeRisoMaterial({ color: KARST, halftone: 0.5 })));
    mesh.position.set(f * width, 1.4, back - 4.5 - index);
    return mesh;
  });
  const clumps = map([sx0 - 1.2, sx1 + 1.4], (x) => {
    const group = bamboo(palette);
    group.position.set(x, -0.02, back + 1.2);
    return group;
  });
  const trees = map([sx0 - 0.6, (sx0 + sx1) / 2 + 0.8, sx1 + 0.3], (x, index) => {
    const tree = makeTree(sage, "#5e3720", 1.3 + (index % 2) * 0.4);
    tree.position.set(x, -0.02, back - 1.6 - (index % 2) * 0.8);
    return tree;
  });
  const lai = makeFigure(ink, palette.gold);
  lai.position.set(sx0 - 0.5, 0, -1.2);
  const rante = makeFigure(sage, clay);
  rante.position.set(sx1 + 0.5, 0, -0.6);
  const tandi = makeFigure(nila, paper);
  tandi.position.set(sx1 + 0.7, 0, 1.6);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6), makeRisoMaterial({ color: "#c9a85a" }));
  stick.position.set(0.22, 0.6, 0.1);
  stick.rotation.z = 0.25;
  tandi.add(stick);
  addAll(group, ground, home, barn, ...hills, ...clumps, ...trees, lai, rante, tandi);

  const tick = (elapsed: number) => {
    lai.rotation.y = 0.8 + Math.sin(elapsed * 0.5) * 0.3;
    rante.rotation.y = -0.9 + Math.sin(elapsed * 0.7 + 1) * 0.3;
    tandi.rotation.y = -2.4 + Math.sin(elapsed * 0.4 + 2) * 0.25;
    clumps.forEach(({ rotation }, index) => (rotation.z = Math.sin(elapsed * 0.8 + index) * 0.03));
  };
  return { group, tick };
}
