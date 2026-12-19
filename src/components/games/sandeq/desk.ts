import * as THREE from "three";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { SIZE, SY, zAt, type Plan } from "./plan";
import { hitBox, retext, scaledLabel } from "./sprites";
import { addAll } from "@/lib/three-add";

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
  const { lawSy, cx1, yPad, slotSy, sdx, t, lineSy, slotX } = plan;
  const group = new THREE.Group();
  const lawStyle = { color: ink, background: paper, border: ink, size: SIZE.sign };
  const law = scaledLabel(" ", lawStyle, plan.k);
  const lawZ = zAt(LAW_Y, lawSy);
  law.position.set(cx1, LAW_Y, lawZ);
  const postMat = makeRisoMaterial({ color: POST, halftone: 0.4 });
  const posts = map([-1, 1], (e) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, LAW_Y, 6), postMat));
    mesh.position.set(cx1 + e * 0.6, LAW_Y / 2, lawZ);
    return mesh;
  });

  const padZ = zAt(yPad, slotSy);
  const padStyle = { color: ink, background: paper, border: nila, size: SIZE.text };
  const pads = map(range(3), (index) => {
    const cell = pickable(new THREE.Group(), { slot: index });
    const pad = makeBlock(0.46, 0.08, 0.42, { color: paperDeep, halftone: 0.3 }, 0.06);
    const sign = scaledLabel(" ", padStyle, plan.k);
    sign.position.y = yPad;
    addAll(cell, pad, sign, hitBox(sdx - 0.06, yPad + t / 2 / SY, 0.8));
    const material: THREE.MeshStandardMaterial = pad.material;
    material.emissive.set(gold);
    material.emissiveIntensity = 0;
    return { cell, sign, mat: material, text: "", look: "plain" };
  });

  const slateStyle = { color: paper, background: ink, border: gold, size: SIZE.text };
  const lines = map(lineSy, (sy) => {
    const sprite = scaledLabel(" ", slateStyle, plan.k);
    sprite.position.set(cx1, 0.5, zAt(0.5, sy));
    sprite.visible = false;
    return { sprite, text: "" };
  });

  const stamp = scaledLabel(" ", { color: paper, background: sage, border: ink, size: SIZE.sign * 1.3 }, plan.k);
  stamp.position.set(cx1, LAW_Y + 0.25, lawZ + 0.2);
  stamp.visible = false;
  addAll(group, law, ...posts, ...map(pads, "cell"), ...map(lines, "sprite"), stamp);
  const state = { law: "" };

  const setLaw = (text: string) => {
    if (text === state.law) return;
    state.law = text;
    retext(law, text, lawStyle);
    posts.forEach(({ position }, index) => (position.x = cx1 + (index ? 1 : -1) * Math.max(0.2, law.scale.x / 2 - 0.25)));
  };

  /** Show the first `count` pads with their signs (none for a check settled only by reasons). */
  const setPads = (texts: string[], looks: PadLook[]) =>
    pads.forEach((pad, index) => {
      const { cell, sign, mat } = pad;
      const isOn = index < texts.length;
      cell.visible = isOn;
      if (!isOn) return;
      cell.position.set(slotX(index, texts.length), 0, padZ);
      if (pad.text !== texts[index]) retext(sign, texts[index], padStyle);
      pad.text = texts[index];
      if (pad.look === looks[index]) return;
      pad.look = looks[index];
      mat.color.set(match(looks[index])
        .with("next", () => gold)
        .with("hot", () => clay)
        .with("lit", () => sage)
        .otherwise(() => paperDeep));
    });

  const setLines = (texts: string[] | null) =>
    lines.forEach((line, index) => {
      const { sprite } = line;
      const text = texts?.[index] ?? null;
      sprite.visible = text !== null;
      if (text === null || text === line.text) return;
      line.text = text;
      retext(sprite, text, slateStyle);
    });

  /** The stamp lands on the board ("LAIK" on green, "GAGAL" on red); null lifts it. */
  const setStamp = (text: string | null, isGood: boolean) => {
    stamp.visible = text !== null;
    if (text === null) return;
    retext(stamp, text, { color: paper, background: isGood ? sage : soga, border: ink, size: SIZE.sign * 1.3 });
    stamp.material.rotation = isGood ? -0.12 : 0.12;
  };

  const tick = (elapsed: number) => pads.forEach(({ mat, look }, index) => (mat.emissiveIntensity = look === "next" ? 0.12 + Math.sin(elapsed * 4 + index) * 0.08 : 0));

  return { group, stamp, setLaw, setPads, setLines, setStamp, tick, lawAt: law.position, padAt: (index: number) => pads[index]?.cell.position ?? law.position };
}

export type Desk = ReturnType<typeof makeDesk>;
