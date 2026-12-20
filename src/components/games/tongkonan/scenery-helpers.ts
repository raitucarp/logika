import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

const WOOD = "#4a3020";

const ROOF = "#3d3a33";

function roof(width: number, depth: number) {
  const shape = new THREE.Shape();
  const halfWidth = width / 2;
  shape.moveTo(-halfWidth, 0.95);
  shape.quadraticCurveTo(0, -0.85, halfWidth, 0.95);
  shape.lineTo(halfWidth + 0.15, 1.15);
  shape.quadraticCurveTo(0, -0.05, -halfWidth - 0.15, 1.15);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geometry.translate(0, 0, -depth / 2);
  return shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color: ROOF, halftone: 0.45 })));
}

const createStilt = (x: number) => {
  const createStiltPost = (z: number) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.08, 1, 8),
      makeRisoMaterial({ color: WOOD, halftone: 0.4 })
    );
    mesh.position.set(x, 0.5, z);
    return mesh;
  };
  return map([-0.45, 0.45], createStiltPost);
};

/** A house on stilts with a saddle roof; `horns` adds the post of buffalo horns in front. */
export function house(scale: number, wall: string, hasHorns: boolean, palette: GamePalette) {
  const { ink, paper } = palette;
  const group = new THREE.Group();
  const stilts = map([-0.9, 0, 0.9], createStilt).flat();
  const body = makeBlock(2, 0.8, 1.1, { color: wall, halftone: 0.35 }, 0.04);
  body.position.y = 1;
  const band = makeBlock(2.04, 0.1, 1.14, { color: ink, halftone: 0.2 }, 0.02);
  band.position.y = 1.55;
  const top = roof(3.4, 1.6);
  top.position.y = 1.85;
  addAll(group, ...stilts, body, band, top);
  if (hasHorns) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8),
      makeRisoMaterial({ color: WOOD, halftone: 0.4 })
    );
    post.position.set(0.55, 0.85, 0.7);
    const createHorn = (index: number) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.2 - index * 0.015, 0.035, 6, 14, Math.PI),
        makeRisoMaterial({ color: paper, halftone: 0.3 })
      );
      mesh.position.set(0.55, 0.75 + index * 0.22, 0.76);
      return mesh;
    };
    const set = map(range(4), createHorn);
    addAll(group, post, ...set);
  }
  group.scale.setScalar(scale);
  return shadowed(group);
}
