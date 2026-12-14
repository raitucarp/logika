import * as THREE from "three";
import { map } from "lodash-es";
import { pickable } from "../engine";
import type { GamePalette } from "../engine";
import { buildHut } from "./hut";
import { HUT, SIZE, signLines, STAND_DZ } from "./layout";
import type { Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";
import type { Labels, StationSpec } from "./types";

/**
 * One station on its stilt deck: the hut and work prop, its sign (name and
 * lines: what it takes and gives, its table, or its kind when sealed), and
 * a step chip showing where it stands in the chosen order's line. It lifts
 * under the pointer, bounces when clicked and its prop moves while it works.
 */

export function makeStation(st: StationSpec, labels: Labels, palette: GamePalette, plan: Plan) {
  const k = plan.k;
  const group = pickable(new THREE.Group(), { station: st.id });
  const body = new THREE.Group();
  const hut = buildHut(st.sealed ? "sealed" : st.look, palette, { w: HUT.deck, d: 1.15 });
  body.add(hut.group);
  const texts = [st.name, ...(plan.sign === "name" ? [] : signLines(labels, st))];
  const sprites = map(texts, (t, i) => {
    const opts =
      i === 0
        ? { color: palette.paper, background: st.sealed ? palette.ink : palette.nila, border: palette.gold, size: SIZE.name * k }
        : { color: palette.ink, background: palette.paper, border: st.sealed ? palette.soga : palette.inkSoft, size: SIZE.line * k };
    const s = pickable(label(t, opts), { station: st.id });
    s.position.set(0, plan.signY[st.id][i] ?? 1.4, plan.signDz);
    return s;
  });
  const chipOpts = { color: palette.ink, background: palette.gold, border: palette.ink, size: SIZE.item * k };
  const chip = label("1", chipOpts);
  chip.visible = false;
  chip.position.set(-0.42, 0.28, STAND_DZ + 0.05);
  const hit = hitBox(HUT.deck, 1.2, 1.2);
  group.add(body, ...sprites, chip, hit);
  const life = { t: 9, hot: false, busy: false, chip: "" };

  /** Step numbers of this station in the chosen line ("" hides the chip). */
  const setChip = (text: string) => {
    if (text === life.chip) return;
    life.chip = text;
    chip.visible = text !== "";
    if (text) retext(chip, text, chipOpts);
  };

  const tick = (dt: number, elapsed: number) => {
    life.t += dt;
    const hop = Math.sin(Math.min(life.t * 9, Math.PI)) * 0.12 * Math.exp(-life.t * 2);
    const lift = life.hot ? 0.07 : 0;
    body.position.y += (hop + lift - body.position.y) * (1 - Math.exp(-dt * 14));
    hut.work.rotation.z = life.busy ? Math.sin(elapsed * 14) * 0.5 : 0;
    hut.work.scale.setScalar(life.busy ? 1 + Math.abs(Math.sin(elapsed * 10)) * 0.18 : 1);
  };

  return {
    id: st.id,
    group,
    /** Where a batch waits in front of the hut (station frame). */
    stand: new THREE.Vector3(0, 0.02, STAND_DZ),
    bump: () => (life.t = 0),
    setHot: (on: boolean) => (life.hot = on),
    setBusy: (on: boolean) => (life.busy = on),
    setChip,
    tick,
  };
}

export type Station = ReturnType<typeof makeStation>;
