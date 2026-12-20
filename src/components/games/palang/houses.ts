import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { HEAD_Y, SIZE, type Plan } from "./plan";
import { label, retext } from "./sprites";

/**
 * Betawi houses. A rumah kebaya for the scenery (raised floor, painted
 * walls, a ridged roof, the front porch with its lean-to roof and langkan
 * railing), and the row of little houses across the top of the table, one
 * per column, each carrying its tag. A claimed house turns clay red, an
 * unmasked one green; the column under the pointer glows gold.
 */

const TEAK = "#6b4127";
const ROOF = "#8c3b2b";

/** A roof ridge: a three-sided prism lying along x. */
function prism(width: number, height: number, depth: number, color: string) {
  const geometry = new THREE.CylinderGeometry(depth / Math.sqrt(3), depth / Math.sqrt(3), width, 3, 1);
  geometry.rotateZ(Math.PI / 2);
  geometry.rotateX(-Math.PI / 2);
  const mesh = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone: 0.4 })));
  mesh.scale.set(1, height / (depth * 0.87), 1);
  return mesh;
}

export function makeKebayaHouse(palette: GamePalette, wall: string) {
  const { soga, paper, sage } = palette;
  const group = new THREE.Group();
  const floor = makeBlock(2.2, 0.22, 1.9, { color: TEAK, halftone: 0.4 }, 0.04);
  const body = makeBlock(1.9, 0.85, 1.1, { color: wall, halftone: 0.35 }, 0.03);
  body.position.set(0, 0.22, -0.3);
  const roof = prism(2.3, 0.75, 1.5, ROOF);
  roof.position.set(0, 1.33, -0.3);
  const porch = makeBlock(2.3, 0.05, 0.75, { color: soga, halftone: 0.4 }, 0.02);
  porch.position.set(0, 1.0, 0.6);
  porch.rotation.x = 0.28;
  const postGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6);
  const postMaterial = makeRisoMaterial({ color: paper });
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    mesh.position.set(side * 0.95, 0.62, 0.85);
    return mesh;
  };
  const posts = map([-1, 1], createMesh);
  const rail = makeBlock(1.4, 0.06, 0.05, { color: sage, halftone: 0.3 }, 0.02);
  rail.position.set(0, 0.45, 0.85);
  group.add(floor, body, roof, porch, rail, ...posts);
  return group;
}

export type HeadLook = "plain" | "hot" | "claim" | "unmasked";

const WALLS = ["#e9d9a6", "#9cc08a", "#f0c27a", "#a9cdd3", "#e7b3a0", "#d9d3b0"];

/** The little houses over the columns, with their tags (and "…" for the endless kampung). */
export function makeHeader(plan: Plan, palette: GamePalette, cornerText: string, tail: string) {
  const { ink, paper, gold, soga, sage, nila, inkSoft } = palette;
  const { cellWidth, houseCount, cellX, nameX, tailX, endless } = plan;
  const group = new THREE.Group();
  const styles = {
    plain: { color: ink, background: paper, border: ink, size: SIZE.head },
    hot: { color: ink, background: gold, border: ink, size: SIZE.head },
    claim: { color: paper, background: soga, border: ink, size: SIZE.head },
    unmasked: { color: paper, background: sage, border: ink, size: SIZE.head },
  };
  const width = Math.min(cellWidth * 0.7, 0.7);
  const createHouse = (index: number) => {
    const group = new THREE.Group();
    group.position.set(cellX(index), 0, 0);
    const body = makeBlock(width, 0.26, 0.42, { color: WALLS[index % WALLS.length], halftone: 0.3 }, 0.03);
    const roof = prism(width + 0.12, 0.22, 0.6, ROOF);
    roof.position.y = 0.38;
    const tag = label(" ", styles.plain);
    tag.position.y = HEAD_Y;
    group.add(body, roof, tag);
    return { group, tag, shown: { text: "", look: "" } };
  };
  const houses = map(range(houseCount), createHouse);
  const corner = label(cornerText, { color: paper, background: nila, border: ink, size: SIZE.head });
  corner.position.set(nameX, HEAD_Y, 0);
  const dots = label(tail, { color: inkSoft, size: SIZE.tail });
  dots.position.set(tailX, HEAD_Y - 0.1, 0);
  dots.visible = endless;
  group.add(corner, dots, ...map(houses, "group"));
  return {
    group,
    set: (index: number, text: string, look: HeadLook) => {
      const house = houses[index];
      if (!house || (house.shown.text === text && house.shown.look === look)) return;
      Object.assign(house.shown, { text, look });
      retext(house.tag, text, styles[look]);
    },
  };
}

export type Header = ReturnType<typeof makeHeader>;
