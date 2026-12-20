import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, TEXT_Y, type Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";

/**
 * One row of the table: a low bamboo bench holding one guest list g(x) (or
 * Ā, or D), its name on the left and, in the endless kampung, "…" on the
 * right. Each cell is a slip of paper: a raised gold invitation carrying
 * the guest's tag, a flat pale slip with "·" (not invited), or a blue slip
 * with "?" (nobody has seen it yet). The text says the same as the colour.
 */

export const SLIP = {
  in: { color: "#e8b85a", height: 1 },
  out: { color: "#efe4cc", height: 0.4 },
  unknown: { color: "#9fbcc4", height: 0.4 },
  differ: { color: "#e39a86", height: 1 },
  same: { color: "#b5d1a6", height: 1 },
  ghost: { color: "#d8ccb4", height: 0.4 },
};
export type SlipLook = keyof typeof SLIP;

export const BENCH = {
  plain: "#c9a77a",
  claim: "#d98b72",
  unmasked: "#a9c39a",
  abar: "#7fa6b2",
  fresh: "#e6cf93",
  ghost: "#ddd2bd",
};
export type BenchLook = keyof typeof BENCH;

export type NameLook = "plain" | "claim" | "unmasked" | "abar" | "ghost";

const nameStyles = (palette: GamePalette) => ({
  plain: { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.name },
  claim: { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.name },
  unmasked: { color: palette.paper, background: palette.sage, border: palette.ink, size: SIZE.name },
  abar: { color: palette.paper, background: palette.nila, border: palette.gold, size: SIZE.name },
  ghost: { color: palette.inkSoft, size: SIZE.name },
});

function makeSlip(row: number, index: number, plan: Plan, palette: GamePalette) {
  const { cellX, cellWidth, rowDepth } = plan;
  const group = new THREE.Group();
  group.position.x = cellX(index);
  const slip = makeBlock(cellWidth * 0.74, 0.16, rowDepth * 0.52, { color: SLIP.out.color, halftone: 0.28 }, 0.04);
  const style = { color: palette.ink, size: SIZE.cell };
  const text = label(" ", style);
  text.position.y = TEXT_Y;
  group.add(slip, text, pickable(hitBox(cellWidth, 0.2, rowDepth * 0.9), { row, column: index }));
  const shown = { text: "", look: "" };
  const life = { hop: 9, lift: 0 };
  return {
    group,
    set: (look: SlipLook, caption: string) => {
      text.visible = caption !== "";
      if (caption !== shown.text && caption !== "") retext(text, caption, style);
      shown.text = caption;
      if (look === shown.look) return;
      shown.look = look;
      slip.material.color.set(SLIP[look].color);
      slip.scale.y = SLIP[look].height;
    },
    hop: () => (life.hop = 0),
    tick: (deltaSeconds: number, lift: number) => {
      life.hop += deltaSeconds;
      const hop = Math.sin(Math.min(life.hop * 7, Math.PI)) * 0.18;
      life.lift += (lift - life.lift) * (1 - Math.exp(-deltaSeconds * 10));
      slip.position.y = hop + life.lift;
    },
  };
}

export type Slip = ReturnType<typeof makeSlip>;

interface ShownState {
  name: string;
  look: NameLook | "";
  body: BenchLook | "";
}

/** A row at depth z: list `row` (0 … N − 1), or −1 for Ā / D, or −2 for the faded row of the endless kampung. */
export function makeRow(row: number, z: number, plan: Plan, palette: GamePalette, tail: string) {
  const { houseCount, cellWidth, rowDepth, rowsX, nameX, tailX, endless } = plan;
  const group = new THREE.Group();
  group.position.z = z;
  const body = makeBlock(
    houseCount * cellWidth + 0.14,
    0.08,
    rowDepth * 0.74,
    { color: BENCH.plain, halftone: 0.35 },
    0.05
  );
  body.position.set(rowsX, -0.06, 0);
  const styles = nameStyles(palette);
  const name = label(" ", styles.plain);
  name.position.set(nameX, TEXT_Y, 0);
  const dots = label(tail, { color: palette.inkSoft, size: SIZE.tail });
  dots.position.set(tailX, TEXT_Y - 0.08, 0);
  dots.visible = endless;
  const createSlip = (index: number) => makeSlip(row, index, plan, palette);
  const slips = map(range(houseCount), createSlip);
  group.add(body, name, dots, ...map(slips, "group"));
  const shown: ShownState = { name: "", look: "", body: "" };
  return {
    group,
    slips,
    setName: (text: string, look: NameLook) => {
      if (text === shown.name && look === shown.look) return;
      Object.assign(shown, { name: text, look });
      retext(name, text, styles[look]);
    },
    setBody: (look: BenchLook) => {
      if (look === shown.body) return;
      shown.body = look;
      body.material.color.set(BENCH[look]);
    },
  };
}

export type Row = ReturnType<typeof makeRow>;
