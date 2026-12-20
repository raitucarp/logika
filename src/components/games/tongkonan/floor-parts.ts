import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock } from "../engine";
import { CORNERS, isBack, isLeft, type Corner } from "./rules";

/**
 * The frame of the plank floor and its corner marks. The frame is four dark
 * sill beams standing a little above the floor all round it, so the floor
 * reads as a raised square on the bare earth. Each corner mark is a flat
 * triangle tucked into a corner of the floor, lit while a panel may still go
 * there and brighter under the pointer.
 */

export const SILL = "#3b2516";
const SILL_WIDTH = 0.2;
const SILL_HEIGHT = 0.1;
const MARK = 0.7;

export function makeSills(floorLength: number) {
  const long = floorLength + 2 * SILL_WIDTH;
  const beam = (width: number, depth: number, x: number, z: number) => {
    const block = makeBlock(width, SILL_HEIGHT, depth, { color: SILL, halftone: 0.3 }, 0.04);
    block.position.set(x, -0.02, z);
    return block;
  };
  const off = floorLength / 2 + SILL_WIDTH / 2;
  return [
    beam(long, SILL_WIDTH, 0, -off),
    beam(long, SILL_WIDTH, 0, off),
    beam(SILL_WIDTH, floorLength, -off, 0),
    beam(SILL_WIDTH, floorLength, off, 0),
  ];
}

/** A right triangle in the corner of the floor, legs along its two edges. */
function cornerMark(floorLength: number, corner: Corner, color: string) {
  const screenX = isLeft(corner) ? -1 : 1;
  const size = isBack(corner) ? -1 : 1;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(-screenX * MARK, 0);
  shape.lineTo(0, -size * MARK);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(Math.PI / 2);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set((screenX * floorLength) / 2, 0.014, (size * floorLength) / 2);
  mesh.renderOrder = 2;
  mesh.visible = false;
  return mesh;
}

export function makeCornerMarks(floorLength: number, color: string) {
  const createCornerMark = (corner: Corner) => cornerMark(floorLength, corner, color);
  const marks = map(CORNERS, createCornerMark);
  /** Light the given corners; the hovered one (if any) shines brighter. */
  const show = (open: Corner[], hot: Corner | null) => {
    const lightCornerMark = (mark: THREE.Mesh<THREE.ShapeGeometry, THREE.MeshBasicMaterial>, index: number) => {
      mark.visible = open.includes(CORNERS[index]);
      mark.material.opacity = hot === index ? 0.95 : 0.55;
    };
    return marks.forEach(lightCornerMark);
  };
  return { marks, show };
}
