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
function prism(w: number, h: number, d: number, color: string) {
  const geo = new THREE.CylinderGeometry(d / Math.sqrt(3), d / Math.sqrt(3), w, 3, 1);
  geo.rotateZ(Math.PI / 2);
  geo.rotateX(-Math.PI / 2);
  const mesh = shadowed(new THREE.Mesh(geo, makeRisoMaterial({ color, halftone: 0.4 })));
  mesh.scale.set(1, h / (d * 0.87), 1);
  return mesh;
}

export function makeKebayaHouse(palette: GamePalette, wall: string) {
  const group = new THREE.Group();
  const floor = makeBlock(2.2, 0.22, 1.9, { color: TEAK, halftone: 0.4 }, 0.04);
  const body = makeBlock(1.9, 0.85, 1.1, { color: wall, halftone: 0.35 }, 0.03);
  body.position.set(0, 0.22, -0.3);
  const roof = prism(2.3, 0.75, 1.5, ROOF);
  roof.position.set(0, 1.33, -0.3);
  const porch = makeBlock(2.3, 0.05, 0.75, { color: palette.soga, halftone: 0.4 }, 0.02);
  porch.position.set(0, 1.0, 0.6);
  porch.rotation.x = 0.28;
  const postGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6);
  const postMat = makeRisoMaterial({ color: palette.paper });
  const posts = map([-1, 1], (s) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set(s * 0.95, 0.62, 0.85);
    return p;
  });
  const rail = makeBlock(1.4, 0.06, 0.05, { color: palette.sage, halftone: 0.3 }, 0.02);
  rail.position.set(0, 0.45, 0.85);
  group.add(floor, body, roof, porch, rail, ...posts);
  return group;
}

export type HeadLook = "plain" | "hot" | "claim" | "unmasked";

const WALLS = ["#e9d9a6", "#9cc08a", "#f0c27a", "#a9cdd3", "#e7b3a0", "#d9d3b0"];

/** The little houses over the columns, with their tags (and "…" for the endless kampung). */
export function makeHeader(plan: Plan, palette: GamePalette, cornerText: string, tail: string) {
  const group = new THREE.Group();
  const styles = {
    plain: { color: palette.ink, background: palette.paper, border: palette.ink, size: SIZE.head },
    hot: { color: palette.ink, background: palette.gold, border: palette.ink, size: SIZE.head },
    claim: { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.head },
    unmasked: { color: palette.paper, background: palette.sage, border: palette.ink, size: SIZE.head },
  };
  const w = Math.min(plan.cw * 0.7, 0.7);
  const houses = map(range(plan.N), (j) => {
    const h = new THREE.Group();
    h.position.set(plan.cellX(j), 0, 0);
    const body = makeBlock(w, 0.26, 0.42, { color: WALLS[j % WALLS.length], halftone: 0.3 }, 0.03);
    const roof = prism(w + 0.12, 0.22, 0.6, ROOF);
    roof.position.y = 0.38;
    const tag = label(" ", styles.plain);
    tag.position.y = HEAD_Y;
    h.add(body, roof, tag);
    return { h, tag, shown: { text: "", look: "" } };
  });
  const corner = label(cornerText, { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.head });
  corner.position.set(plan.nameX, HEAD_Y, 0);
  const dots = label(tail, { color: palette.inkSoft, size: SIZE.tail });
  dots.position.set(plan.tailX, HEAD_Y - 0.1, 0);
  dots.visible = plan.endless;
  group.add(corner, dots, ...map(houses, "h"));
  return {
    group,
    set: (j: number, text: string, look: HeadLook) => {
      const house = houses[j];
      if (!house || (house.shown.text === text && house.shown.look === look)) return;
      Object.assign(house.shown, { text, look });
      retext(house.tag, text, styles[look]);
    },
  };
}

export type Header = ReturnType<typeof makeHeader>;
