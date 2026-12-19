import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Look, RowView } from "./gridview";
import { SIZE, type Plan } from "./plan";
import { label, retext, scaleText } from "./sprites";

/**
 * Kak Ros' board on the far bank: a dark plank wall with rows of lamps,
 * one row per pattern, its columns standing right above the cannons they
 * record. A lit lamp reads 1, a dark one 0 (the digit is always written,
 * so colour is never the only cue); a wrong lamp turns red. Diagonal cells
 * of a list sit in a blue frame. Every row ends in "…": patterns go on.
 */

const WALL = "#3b2a20";
const LAMP: Record<Look, string> = { on: "#f2c14e", off: "#2b2b33", blank: "#8d7a66", bad: "#c0503c" };

interface ShownState {
  text: string;
  look: Look;
}

function makeCell(plan: Plan, palette: GamePalette, x: number, y: number) {
  const { nila, ink, paper } = palette;
  const { gridZ, lampR } = plan;
  const group = new THREE.Group();
  group.position.set(x, y, gridZ);
  const disc = (radius: number, color: string) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.06, 20), makeRisoMaterial({ color, halftone: 0.2 }));
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  };
  const lamp = disc(lampR, LAMP.blank);
  lamp.position.z = 0.04;
  const frame = disc(lampR + 0.08, nila);
  frame.visible = false;
  const styles = { dark: { color: ink, size: SIZE.lamp }, light: { color: paper, size: SIZE.lamp } };
  const digit = label(" ", styles.dark);
  digit.position.z = 0.12;
  group.add(frame, lamp, digit);
  const shown: ShownState = { text: "", look: "blank" };
  return {
    group,
    set: (text: string, look: Look, hasRing: boolean) => {
      frame.visible = hasRing;
      digit.visible = text !== "";
      if (look !== shown.look) {
        const material: THREE.MeshStandardMaterial = lamp.material;
        material.color.set(LAMP[look]);
        material.emissive.set(look === "on" ? "#7a4a00" : "#000000");
      }
      if (text !== "" && (text !== shown.text || look !== shown.look)) retext(digit, text, look === "on" ? styles.dark : styles.light);
      Object.assign(shown, { text, look });
    },
  };
}

export function makeGrid(plan: Plan, palette: GamePalette, dots: string) {
  const { ink, paper, gold, soga } = palette;
  const { gridX0, rowX1, gridTop, gridZ, rowY, headX, slotX, colHeadY } = plan;
  const group = new THREE.Group();
  const x0 = gridX0 - 0.15;
  const x1 = rowX1 + 0.1;
  const wall = makeBlock(x1 - x0, gridTop + 0.15, 0.12, { color: WALL, halftone: 0.4 }, 0.04);
  wall.position.set((x0 + x1) / 2, 0, gridZ - 0.12);
  const posts = map([x0 + 0.1, x1 - 0.1], (x) => {
    const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, gridTop + 0.5, 8), makeRisoMaterial({ color: "#5e3a22" })));
    post.position.set(x, (gridTop + 0.5) / 2 - 0.2, gridZ - 0.02);
    return post;
  });
  const headStyle = { color: ink, background: paper, border: gold, size: SIZE.head };
  const hotStyle = { color: paper, background: soga, border: ink, size: SIZE.head };
  const colStyle = { color: paper, size: SIZE.head };
  const rows = map(range(plan.rows), (r) => {
    const y = rowY(r);
    const head = label(" ", headStyle);
    head.position.set(headX, y, gridZ + 0.1);
    const more = label(dots, colStyle);
    more.position.set(slotX(plan.w), y, gridZ + 0.1);
    const cells = map(range(plan.w), (c) => makeCell(plan, palette, slotX(c), y));
    group.add(head, more, ...map(cells, "group"));
    return { head, more, cells, shown: { head: "", isHot: false } };
  });
  const cols = map(range(plan.w + 1), (c) => {
    const sprite = label(" ", colStyle);
    sprite.position.set(slotX(c), colHeadY, gridZ + 0.1);
    return sprite;
  });
  group.add(wall, ...posts, ...cols);
  scaleText(group, plan.k);

  /** Column heads: the cannon numbers, then "…". */
  const setColumns = (start: number) =>
    cols.forEach((col, c) => retext(col, c < plan.w ? String(start + c) : dots, colStyle));

  const setRows = (views: RowView[]) =>
    rows.forEach((row, r) => {
      const { head, more, cells } = row;
      const view = views[r];
      [head, more].forEach((sprite) => (sprite.visible = !!view));
      cells.forEach(({ group, set }, c) => {
        group.visible = !!view;
        if (view) set(view.cells[c]?.text ?? "", view.cells[c]?.look ?? "blank", view.cells[c]?.hasRing ?? false);
      });
      if (!view || (view.head === row.shown.head && view.isCurrent === row.shown.isHot)) return;
      row.shown = { head: view.head, isHot: view.isCurrent };
      retext(head, view.head, view.isCurrent ? hotStyle : headStyle);
    });

  return { group, setColumns, setRows };
}

export type Grid = ReturnType<typeof makeGrid>;
