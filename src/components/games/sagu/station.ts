import * as THREE from "three";
import { map } from "lodash-es";
import { pickable } from "../engine";
import type { GamePalette } from "../engine";
import { buildHut } from "./hut";
import { HUT, SIZE, signLines, STAND_DELTA_Z } from "./layout";
import type { Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";
import type { Labels, StationSpecification } from "./types";

/**
 * One station on its stilt deck: the hut and work prop, its sign (name and
 * lines: what it takes and gives, its table, or its kind when sealed), and
 * a step chip showing where it stands in the chosen order's line. It lifts
 * under the pointer, bounces when clicked and its prop moves while it works.
 */

export function makeStation(station: StationSpecification, labels: Labels, palette: GamePalette, plan: Plan) {
  const { sign, signY, signDeltaZ } = plan;
  const { paper, ink, nila, gold, soga, inkSoft } = palette;
  const { id, sealed, look, name } = station;
  const { textScale } = plan;
  const group = pickable(new THREE.Group(), { station: id });
  const body = new THREE.Group();
  const hut = buildHut(sealed ? "sealed" : look, palette, { width: HUT.deck, depth: 1.15 });
  body.add(hut.group);
  const texts = [name, ...(sign === "name" ? [] : signLines(labels, station))];
  const createSprite = (text: string, index: number) => {
    const options =
      index === 0
        ? { color: paper, background: sealed ? ink : nila, border: gold, size: SIZE.name * textScale }
        : { color: ink, background: paper, border: sealed ? soga : inkSoft, size: SIZE.line * textScale };
    const sprite = pickable(label(text, options), { station: id });
    sprite.position.set(0, signY[id][index] ?? 1.4, signDeltaZ);
    return sprite;
  };
  const sprites = map(texts, createSprite);
  const chipOptions = { color: ink, background: gold, border: ink, size: SIZE.item * textScale };
  const chip = label("1", chipOptions);
  chip.visible = false;
  chip.position.set(-0.42, 0.28, STAND_DELTA_Z + 0.05);
  const hit = hitBox(HUT.deck, 1.2, 1.2);
  group.add(body, ...sprites, chip, hit);
  const life = { age: 9, isHot: false, isBusy: false, chip: "" };

  /** Step numbers of this station in the chosen line ("" hides the chip). */
  const setChip = (text: string) => {
    if (text === life.chip) return;
    life.chip = text;
    chip.visible = text !== "";
    if (text) retext(chip, text, chipOptions);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    life.age += deltaSeconds;
    const hop = Math.sin(Math.min(life.age * 9, Math.PI)) * 0.12 * Math.exp(-life.age * 2);
    const lift = life.isHot ? 0.07 : 0;
    body.position.y += (hop + lift - body.position.y) * (1 - Math.exp(-deltaSeconds * 14));
    hut.work.rotation.z = life.isBusy ? Math.sin(elapsed * 14) * 0.5 : 0;
    hut.work.scale.setScalar(life.isBusy ? 1 + Math.abs(Math.sin(elapsed * 10)) * 0.18 : 1);
  };

  return {
    id,
    group,
    /** Where a batch waits in front of the hut (station frame). */
    stand: new THREE.Vector3(0, 0.02, STAND_DELTA_Z),
    bump: () => (life.age = 0),
    setHot: (isOn: boolean) => (life.isHot = isOn),
    setBusy: (isOn: boolean) => (life.isBusy = isOn),
    setChip,
    tick,
  };
}

export type Station = ReturnType<typeof makeStation>;
