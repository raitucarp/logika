import * as THREE from "three";
import { map, range } from "lodash-es";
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
  const group = new THREE.Group();
  const lawStyle = { color: palette.ink, background: palette.paper, border: palette.ink, size: SIZE.sign };
  const law = scaledLabel(" ", lawStyle, plan.k);
  const lawZ = zAt(LAW_Y, plan.lawSy);
  law.position.set(plan.cx1, LAW_Y, lawZ);
  const postMat = makeRisoMaterial({ color: POST, halftone: 0.4 });
  const posts = map([-1, 1], (e) => {
    const p = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, LAW_Y, 6), postMat));
    p.position.set(plan.cx1 + e * 0.6, LAW_Y / 2, lawZ);
    return p;
  });

  const padZ = zAt(plan.yPad, plan.slotSy);
  const padStyle = { color: palette.ink, background: palette.paper, border: palette.nila, size: SIZE.text };
  const pads = map(range(3), (i) => {
    const cell = pickable(new THREE.Group(), { slot: i });
    const pad = makeBlock(0.46, 0.08, 0.42, { color: palette.paperDeep, halftone: 0.3 }, 0.06);
    const sign = scaledLabel(" ", padStyle, plan.k);
    sign.position.y = plan.yPad;
    addAll(cell, pad, sign, hitBox(plan.sdx - 0.06, plan.yPad + plan.t / 2 / SY, 0.8));
    const mat = pad.material as THREE.MeshStandardMaterial;
    mat.emissive.set(palette.gold);
    mat.emissiveIntensity = 0;
    return { cell, sign, mat, text: "", look: "plain" as PadLook };
  });

  const slateStyle = { color: palette.paper, background: palette.ink, border: palette.gold, size: SIZE.text };
  const lines = map(plan.lineSy, (sy) => {
    const s = scaledLabel(" ", slateStyle, plan.k);
    s.position.set(plan.cx1, 0.5, zAt(0.5, sy));
    s.visible = false;
    return { sprite: s, text: "" };
  });

  const stamp = scaledLabel(" ", { color: palette.paper, background: palette.sage, border: palette.ink, size: SIZE.sign * 1.3 }, plan.k);
  stamp.position.set(plan.cx1, LAW_Y + 0.25, lawZ + 0.2);
  stamp.visible = false;
  addAll(group, law, ...posts, ...map(pads, "cell"), ...map(lines, "sprite"), stamp);
  const state = { law: "" };

  const setLaw = (text: string) => {
    if (text === state.law) return;
    state.law = text;
    retext(law, text, lawStyle);
    posts.forEach((p, i) => (p.position.x = plan.cx1 + (i ? 1 : -1) * Math.max(0.2, law.scale.x / 2 - 0.25)));
  };

  /** Show the first `count` pads with their signs (none for a check settled only by reasons). */
  const setPads = (texts: string[], looks: PadLook[]) =>
    pads.forEach((p, i) => {
      const on = i < texts.length;
      p.cell.visible = on;
      if (!on) return;
      p.cell.position.set(plan.slotX(i, texts.length), 0, padZ);
      if (p.text !== texts[i]) retext(p.sign, texts[i], padStyle);
      p.text = texts[i];
      if (p.look === looks[i]) return;
      p.look = looks[i];
      p.mat.color.set(looks[i] === "next" ? palette.gold : looks[i] === "hot" ? palette.clay : looks[i] === "lit" ? palette.sage : palette.paperDeep);
    });

  const setLines = (texts: string[] | null) =>
    lines.forEach((l, i) => {
      const text = texts?.[i] ?? null;
      l.sprite.visible = text !== null;
      if (text === null || text === l.text) return;
      l.text = text;
      retext(l.sprite, text, slateStyle);
    });

  /** The stamp lands on the board ("LAIK" on green, "GAGAL" on red); null lifts it. */
  const setStamp = (text: string | null, good: boolean) => {
    stamp.visible = text !== null;
    if (text === null) return;
    retext(stamp, text, { color: palette.paper, background: good ? palette.sage : palette.soga, border: palette.ink, size: SIZE.sign * 1.3 });
    stamp.material.rotation = good ? -0.12 : 0.12;
  };

  const tick = (elapsed: number) => pads.forEach((p, i) => (p.mat.emissiveIntensity = p.look === "next" ? 0.12 + Math.sin(elapsed * 4 + i) * 0.08 : 0));

  return { group, stamp, setLaw, setPads, setLines, setStamp, tick, lawAt: law.position, padAt: (i: number) => pads[i]?.cell.position ?? law.position };
}

export type Desk = ReturnType<typeof makeDesk>;
