import * as THREE from "three";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { type Plan } from "./plan";
import { DRAWER, RACK_Z, SIZE } from "./plan-sizes";
import { hitBox, label } from "./sprites";

type Button = "prev" | "next";

export function makePageButton(
  text: string,
  dots: string | null,
  x: number,
  plan: Plan,
  palette: GamePalette,
  button: Button
) {
  const { nila, paper, ink, inkSoft } = palette;
  const { pageWidth } = plan;
  const group = pickable(new THREE.Group(), { button });
  group.position.set(x, 0, RACK_Z);
  const block = makeBlock(pageWidth, 0.42, DRAWER.depth, { color: nila, halftone: 0.35 }, 0.08);
  const style = { color: paper, background: nila, border: ink, size: SIZE.arrow };
  const sign = label(text, style);
  sign.position.y = 0.5 + (SIZE.arrow * plan.textScale) / 2;
  group.add(block, sign, hitBox(pageWidth + 0.2, 1.2, DRAWER.depth + 0.4));
  if (dots) {
    const more = label(dots, { color: ink, size: SIZE.arrow });
    more.position.y = sign.position.y + (SIZE.arrow * plan.textScale) / 0.9;
    group.add(more);
  }
  return {
    group,
    setEnabled: (isOn: boolean) => {
      block.material.color.set(isOn ? nila : inkSoft);
      sign.material.opacity = isOn ? 1 : 0.45;
    },
  };
}
