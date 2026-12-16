import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SY, worldAtScreen } from "./geo";
import type { Plan } from "./plan";
import { dropObject, hitBox, label } from "./sprites";
import { addAll } from "@/lib/three-add";

/**
 * Painted rafts moored in the empty corner below the left quay edge, one
 * per plaque, stacked upward and right-aligned beside the walkway (on tall
 * canvases, in one row below the quay): the undo and check tools, or the
 * three ways of writing a shed number as a slip. A pressed plaque dips; a lit one (check mode, the
 * picked way) turns gold.
 */

export interface PlaqueItem {
  id: string;
  text: string;
  lit?: boolean;
}

const LIFT = 0.22;

function makePlaque(item: PlaqueItem, spot: Plan["plaques"][number], plan: Plan, palette: GamePalette) {
  const sign = label(item.text, { color: palette.ink, size: 0.3 }, plan.k);
  const w = sign.scale.x + 0.3;
  const group = pickable(new THREE.Group(), { plaque: item.id });
  group.position.copy(worldAtScreen(spot.centre ? spot.sx : spot.sx - w / 2, spot.sy - SY * LIFT, 0));
  group.rotation.y = Math.PI / 4;
  const raft = makeBlock(w, 0.14, plan.plaqueH / 0.82, { color: item.lit ? palette.gold : palette.paperDeep, halftone: 0.3 }, 0.06);
  raft.position.y = 0.02;
  sign.position.y = LIFT;
  addAll(group, raft, sign, hitBox(w + 0.1, 0.5, plan.plaqueH / 0.82 + 0.1));
  const life = { press: 9 };
  return {
    id: item.id,
    group,
    press: () => (life.press = 0),
    tick: (dt: number, elapsed: number) => {
      life.press += dt;
      raft.position.y = 0.02 - Math.sin(Math.min(life.press * 10, Math.PI)) * 0.08 + Math.sin(elapsed * 1.5 + spot.sy * 3) * 0.015;
    },
  };
}

export function createPlaques(parent: THREE.Object3D, palette: GamePalette) {
  const life = { key: "", plan: null as Plan | null, items: [] as PlaqueItem[], list: [] as ReturnType<typeof makePlaque>[], group: null as THREE.Group | null };

  const rebuild = () => {
    if (life.group) dropObject(life.group);
    const plan = life.plan;
    if (!plan) return;
    const group = new THREE.Group();
    life.list = map(life.items, (it, i) => makePlaque(it, plan.plaques[i] ?? plan.plaques[0], plan, palette));
    addAll(group, ...map(life.list, "group"));
    parent.add(group);
    life.group = group;
  };

  /** Shows these plaques (rebuilt only when they change). */
  const show = (items: PlaqueItem[]) => {
    const key = JSON.stringify(items);
    if (key === life.key) return;
    Object.assign(life, { key, items });
    rebuild();
  };

  const place = (plan: Plan) => {
    life.plan = plan;
    rebuild();
  };

  const press = (id: string) => life.list.find((p) => p.id === id)?.press();
  const ids = () => map(life.items, "id");
  const tick = (dt: number, elapsed: number) => life.list.forEach((p) => p.tick(dt, elapsed));
  return { show, place, press, ids, tick };
}

export type PlaquesView = ReturnType<typeof createPlaques>;
