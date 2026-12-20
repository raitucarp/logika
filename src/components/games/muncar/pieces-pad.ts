import * as THREE from "three";
import { constant } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock } from "../engine";
import type { GamePalette } from "../engine";
import { worldOf } from "./geometry";
import { label, retext } from "./sprites";
import type { Slip } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The fixed pieces of a level: stall pads (a woven mat with its slip on a
 * low sign: gold while open, green with a tick shape when an honest crate
 * stands on it, red when a corrected crate does), hall pillars, the
 * multiplying machines (a scale with its factor on a sign), and the far
 * stalls beyond the window, each at the end of its class's diagonal aisle.
 */
export type PadLook = "open" | "done" | "inked";

interface PadLife {
  look: PadLook | "";
  isCovered: boolean;
}

export function makePad(at: Slip, text: string, palette: GamePalette, textScale: number) {
  const { gold, paperDeep, sage, soga } = palette;
  const group = new THREE.Group();
  group.position.copy(worldOf(at));
  const material = makeBlock(0.86, 0.03, 0.86, { color: gold, halftone: 0.3 }, 0.05);
  const border = makeBlock(0.5, 0.035, 0.5, { color: paperDeep, halftone: 0.2 }, 0.04);
  border.rotation.y = Math.PI / 4;
  const style = { color: palette.ink, background: paperDeep, border: gold, size: 0.3 };
  const sign = label(text, style, textScale);
  sign.position.y = 0.25 + 0.2 * textScale;
  sign.renderOrder = 6;
  addAll(group, material, border);
  group.add(sign);
  const life: PadLife = { look: "", isCovered: false };
  const setLook = (look: PadLook, isCovered: boolean) => {
    if (look === life.look && isCovered === life.isCovered) return;
    Object.assign(life, { look, isCovered });
    const colour = match(look).with("done", constant(sage)).with("inked", constant(soga)).otherwise(constant(gold));
    material.material.color.set(colour);
    border.rotation.y = look === "done" ? 0 : Math.PI / 4;
    retext(sign, text, { ...style, border: colour });
    sign.visible = !isCovered;
  };
  return { group, setLook };
}
