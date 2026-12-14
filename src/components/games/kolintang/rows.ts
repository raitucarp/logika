import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { BAR, SIZE, TEXT_Y, type Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";

/**
 * One row of the array: a carved kolintang frame with a bar (bilah) per
 * beat, the row's name on the left and "…" on the right, because every
 * song goes on. A struck beat is a tall honey-gold bar, a rest a low dark
 * one, a number bar is plain teak; the text on the bar says the same thing
 * (so colour is never the only cue). The counter-card's bars can be picked.
 */

export const BAR_LOOK = {
  on: { color: "#e0a83e", h: 1 },
  off: { color: "#4b3224", h: 0.37 },
  num: { color: "#c98d4e", h: 0.7 },
  unknown: { color: "#e7dcc6", h: 0.37 },
  back: { color: "#1f5c6e", h: 0.37 },
  ghost: { color: "#cdbfa5", h: 0.37 },
};
export type BarLook = keyof typeof BAR_LOOK;

export const BODY = { plain: "#e9dcc0", beaten: "#b8cdb0", same: "#e8a08e", fresh: "#efd08f", counter: "#f3e2b8", ghost: "#ddd2bd", back: "#9fb9bf" };
export type BodyLook = keyof typeof BODY;

export type NameLook = "plain" | "beaten" | "same" | "fresh" | "counter" | "ghost";

const nameStyles = (palette: GamePalette) => ({
  plain: { color: palette.ink, background: palette.paper, border: palette.gold, size: SIZE.name },
  beaten: { color: palette.paper, background: palette.sage, border: palette.ink, size: SIZE.name },
  same: { color: palette.paper, background: palette.soga, border: palette.ink, size: SIZE.name },
  fresh: { color: palette.ink, background: "#efd08f", border: palette.soga, size: SIZE.name },
  counter: { color: palette.paper, background: palette.nila, border: palette.gold, size: SIZE.name },
  ghost: { color: palette.inkSoft, size: SIZE.name },
});

function makeBar(j: number, plan: Plan, palette: GamePalette, pick: boolean) {
  const group = new THREE.Group();
  group.position.x = plan.cellX(j);
  const bar = makeBlock(plan.cw * 0.78, BAR.high, plan.rd * 0.42, { color: BAR_LOOK.off.color, halftone: 0.3 }, 0.04);
  const style = { color: palette.ink, size: SIZE.cell };
  const text = label(" ", style);
  text.position.y = TEXT_Y;
  text.visible = false;
  group.add(bar, text);
  if (pick) group.add(pickable(hitBox(plan.cw, 0.7, plan.rd * 0.9), { beat: j }));
  const shown = { text: "", look: "" };
  const life = { hop: 9, base: 0 };
  return {
    group,
    set: (look: BarLook, t: string) => {
      text.visible = t !== "";
      if (t !== shown.text && t !== "") retext(text, t, style);
      shown.text = t;
      if (look === shown.look) return;
      shown.look = look;
      (bar.material as THREE.MeshStandardMaterial).color.set(BAR_LOOK[look].color);
      bar.scale.y = BAR_LOOK[look].h;
    },
    hop: () => (life.hop = 0),
    tick: (dt: number, lift: number) => {
      life.hop += dt;
      const hop = Math.sin(Math.min(life.hop * 7, Math.PI)) * 0.16;
      life.base += (lift - life.base) * (1 - Math.exp(-dt * 10));
      bar.position.y = hop + life.base;
    },
  };
}

export type Bar = ReturnType<typeof makeBar>;

/** A row at depth z: kind "card" (Rio's cards and the faded row) or "counter". */
export function makeRow(z: number, plan: Plan, palette: GamePalette, tail: string, pick: boolean) {
  const group = new THREE.Group();
  group.position.z = z;
  const body = makeBlock(plan.N * plan.cw + 0.14, 0.08, plan.rd * 0.74, { color: BODY.plain, halftone: 0.35 }, 0.05);
  body.position.set(plan.rowsX, -0.06, 0);
  const styles = nameStyles(palette);
  const name = label(" ", styles.plain);
  name.position.set(plan.nameX, TEXT_Y, 0);
  const dots = label(tail, { color: palette.inkSoft, size: SIZE.tail });
  dots.position.set(plan.tailX, TEXT_Y - 0.08, 0);
  const bars = map(range(plan.N), (j) => makeBar(j, plan, palette, pick));
  group.add(body, name, dots, ...map(bars, "group"));
  const shown = { name: "", look: "" as NameLook | "", body: "" as BodyLook | "" };
  return {
    group,
    bars,
    setName: (text: string, look: NameLook) => {
      if (text === shown.name && look === shown.look) return;
      Object.assign(shown, { name: text, look });
      retext(name, text, styles[look]);
    },
    setBody: (look: BodyLook) => {
      if (look === shown.body) return;
      shown.body = look;
      (body.material as THREE.MeshStandardMaterial).color.set(BODY[look]);
    },
    setTail: (on: boolean) => (dots.visible = on),
  };
}

export type Row = ReturnType<typeof makeRow>;
