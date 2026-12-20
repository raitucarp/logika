import * as THREE from "three";
import { constant, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { type Plan } from "./plan";
import { SIZE, screenY, zAt } from "./plan-sizes";
import { hitBox, retext, scaledLabel } from "./sprites";
import { addAll } from "@/lib/three-add";
import type { Line, RefreshPadInput, SetMaterialEmissiveIntensityInput } from "./desk-types";

/**
 * Indah's inspection table on the sand: the law board on two posts, the
 * witness slots (low pads, each with its sign "a = 3"), Indah's chalk slate
 * with the two lines of the last calculation (wide canvases only) and the
 * big stamp that lands on the board when a check is settled.
 */

const LAW_Y = 1.05;
const POST = "#6b4a2e";
export type PadLook = "plain" | "hot" | "next" | "lit";

export function makeDesk(plan: Plan, palette: GamePalette) {
  const { ink, paper, nila, paperDeep, gold, sage, clay, soga } = palette;
  const { lawScreenY, centerX1, yPad, slotScreenY, slotDeltaX, age, lineScreenY, slotX } = plan;
  const group = new THREE.Group();
  const lawStyle = { color: ink, background: paper, border: ink, size: SIZE.sign };
  const law = scaledLabel(" ", lawStyle, plan.textScale);
  const lawZ = zAt(LAW_Y, lawScreenY);
  law.position.set(centerX1, LAW_Y, lawZ);
  const postMaterial = makeRisoMaterial({ color: POST, halftone: 0.4 });
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, LAW_Y, 6), postMaterial));
    mesh.position.set(centerX1 + side * 0.6, LAW_Y / 2, lawZ);
    return mesh;
  };
  const posts = map([-1, 1], createMesh);

  const padZ = zAt(yPad, slotScreenY);
  const padStyle = { color: ink, background: paper, border: nila, size: SIZE.text };
  const createPad = (index: number) => {
    const cell = pickable(new THREE.Group(), { slot: index });
    const pad = makeBlock(0.46, 0.08, 0.42, { color: paperDeep, halftone: 0.3 }, 0.06);
    const sign = scaledLabel(" ", padStyle, plan.textScale);
    sign.position.y = yPad;
    addAll(cell, pad, sign, hitBox(slotDeltaX - 0.06, yPad + age / 2 / screenY, 0.8));
    const material: THREE.MeshStandardMaterial = pad.material;
    material.emissive.set(gold);
    material.emissiveIntensity = 0;
    return { cell, sign, material, text: "", look: "plain" };
  };
  const pads = map(range(3), createPad);

  const slateStyle = { color: paper, background: ink, border: gold, size: SIZE.text };
  const createLine = (rowScreenY: number) => {
    const sprite = scaledLabel(" ", slateStyle, plan.textScale);
    sprite.position.set(centerX1, 0.5, zAt(0.5, rowScreenY));
    sprite.visible = false;
    return { sprite, text: "" };
  };
  const lines = map(lineScreenY, createLine);

  const stamp = scaledLabel(
    " ",
    { color: paper, background: sage, border: ink, size: SIZE.sign * 1.3 },
    plan.textScale
  );
  stamp.position.set(centerX1, LAW_Y + 0.25, lawZ + 0.2);
  stamp.visible = false;
  addAll(group, law, ...posts, ...map(pads, "cell"), ...map(lines, "sprite"), stamp);
  const state = { law: "" };

  const setLaw = (text: string) => {
    if (text === state.law) return;
    state.law = text;
    retext(law, text, lawStyle);
    const setPositionX = (
      { position }: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>,
      index: number
    ) => (position.x = centerX1 + (index ? 1 : -1) * Math.max(0.2, law.scale.x / 2 - 0.25));
    posts.forEach(setPositionX);
  };

  /** Show the first `count` pads with their signs (none for a check settled only by reasons). */
  const setPads = (texts: string[], looks: PadLook[]) => {
    const refreshPad = (pad: RefreshPadInput, index: number) => {
      const { cell, sign, material } = pad;
      const isOn = index < texts.length;
      cell.visible = isOn;
      if (!isOn) return;
      cell.position.set(slotX(index, texts.length), 0, padZ);
      if (pad.text !== texts[index]) retext(sign, texts[index], padStyle);
      pad.text = texts[index];
      if (pad.look === looks[index]) return;
      pad.look = looks[index];
      material.color.set(
        match(looks[index])
          .with("next", constant(gold))
          .with("hot", constant(clay))
          .with("lit", constant(sage))
          .otherwise(constant(paperDeep))
      );
    };
    return pads.forEach(refreshPad);
  };

  const setLines = (texts: string[] | null) => {
    const refreshLine = (line: Line, index: number) => {
      const { sprite } = line;
      const text = texts?.[index] ?? null;
      sprite.visible = text !== null;
      if (text === null || text === line.text) return;
      line.text = text;
      retext(sprite, text, slateStyle);
    };
    return lines.forEach(refreshLine);
  };

  /** The stamp lands on the board ("LAIK" on green, "GAGAL" on red); null lifts it. */
  const setStamp = (text: string | null, isGood: boolean) => {
    stamp.visible = text !== null;
    if (text === null) return;
    retext(stamp, text, { color: paper, background: isGood ? sage : soga, border: ink, size: SIZE.sign * 1.3 });
    stamp.material.rotation = isGood ? -0.12 : 0.12;
  };

  const tick = (elapsed: number) => {
    const setMaterialEmissiveIntensity = ({ material, look }: SetMaterialEmissiveIntensityInput, index: number) =>
      (material.emissiveIntensity = look === "next" ? 0.12 + Math.sin(elapsed * 4 + index) * 0.08 : 0);
    return pads.forEach(setMaterialEmissiveIntensity);
  };

  return {
    group,
    stamp,
    setLaw,
    setPads,
    setLines,
    setStamp,
    tick,
    lawAt: law.position,
    padAt: (index: number) => pads[index]?.cell.position ?? law.position,
  };
}

export type Desk = ReturnType<typeof makeDesk>;
