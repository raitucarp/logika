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

function makeCell(plan: Plan, palette: GamePalette, x: number, y: number) {
  const group = new THREE.Group();
  group.position.set(x, y, plan.gridZ);
  const disc = (r: number, color: string) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 20), makeRisoMaterial({ color, halftone: 0.2 }));
    m.rotation.x = Math.PI / 2;
    return m;
  };
  const lamp = disc(plan.lampR, LAMP.blank);
  lamp.position.z = 0.04;
  const frame = disc(plan.lampR + 0.08, palette.nila);
  frame.visible = false;
  const styles = { dark: { color: palette.ink, size: SIZE.lamp }, light: { color: palette.paper, size: SIZE.lamp } };
  const digit = label(" ", styles.dark);
  digit.position.z = 0.12;
  group.add(frame, lamp, digit);
  const shown = { text: "", look: "blank" as Look };
  return {
    group,
    set: (text: string, look: Look, ring: boolean) => {
      frame.visible = ring;
      digit.visible = text !== "";
      if (look !== shown.look) {
        const mat = lamp.material as THREE.MeshStandardMaterial;
        mat.color.set(LAMP[look]);
        mat.emissive.set(look === "on" ? "#7a4a00" : "#000000");
      }
      if (text !== "" && (text !== shown.text || look !== shown.look)) retext(digit, text, look === "on" ? styles.dark : styles.light);
      Object.assign(shown, { text, look });
    },
  };
}

export function makeGrid(plan: Plan, palette: GamePalette, dots: string) {
  const group = new THREE.Group();
  const x0 = plan.gridX0 - 0.15;
  const x1 = plan.rowX1 + 0.1;
  const wall = makeBlock(x1 - x0, plan.gridTop + 0.15, 0.12, { color: WALL, halftone: 0.4 }, 0.04);
  wall.position.set((x0 + x1) / 2, 0, plan.gridZ - 0.12);
  const posts = map([x0 + 0.1, x1 - 0.1], (x) => {
    const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, plan.gridTop + 0.5, 8), makeRisoMaterial({ color: "#5e3a22" })));
    post.position.set(x, (plan.gridTop + 0.5) / 2 - 0.2, plan.gridZ - 0.02);
    return post;
  });
  const headStyle = { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.head };
  const hotStyle = { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.head };
  const colStyle = { color: palette.paper, size: SIZE.head };
  const rows = map(range(plan.rows), (r) => {
    const y = plan.rowY(r);
    const head = label(" ", headStyle);
    head.position.set(plan.headX, y, plan.gridZ + 0.1);
    const more = label(dots, colStyle);
    more.position.set(plan.slotX(plan.w), y, plan.gridZ + 0.1);
    const cells = map(range(plan.w), (c) => makeCell(plan, palette, plan.slotX(c), y));
    group.add(head, more, ...map(cells, "group"));
    return { head, more, cells, shown: { head: "", hot: false } };
  });
  const cols = map(range(plan.w + 1), (c) => {
    const s = label(" ", colStyle);
    s.position.set(plan.slotX(c), plan.colHeadY, plan.gridZ + 0.1);
    return s;
  });
  group.add(wall, ...posts, ...cols);
  scaleText(group, plan.k);

  /** Column heads: the cannon numbers, then "…". */
  const setColumns = (start: number) =>
    cols.forEach((s, c) => retext(s, c < plan.w ? String(start + c) : dots, colStyle));

  const setRows = (views: RowView[]) =>
    rows.forEach((row, r) => {
      const v = views[r];
      [row.head, row.more].forEach((s) => (s.visible = !!v));
      row.cells.forEach((cell, c) => {
        cell.group.visible = !!v;
        if (v) cell.set(v.cells[c]?.text ?? "", v.cells[c]?.look ?? "blank", v.cells[c]?.ring ?? false);
      });
      if (!v || (v.head === row.shown.head && v.current === row.shown.hot)) return;
      row.shown = { head: v.head, hot: v.current };
      retext(row.head, v.head, v.current ? hotStyle : headStyle);
    });

  return { group, setColumns, setRows };
}

export type Grid = ReturnType<typeof makeGrid>;
