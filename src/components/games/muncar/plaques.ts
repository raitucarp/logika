import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { screenY, worldAtScreen } from "./geometry";
import type { Plan } from "./plan";
import { dropObject, hitBox, label } from "./sprites";
import { addAll } from "@/lib/three-add";

type Plaque = ReturnType<typeof makePlaque>;

/**
 * Painted rafts moored in the empty corner below the left quay edge, one
 * per plaque, stacked upward and right-aligned beside the walkway (on tall
 * canvases, in one row below the quay): the undo and check tools, or the
 * three ways of writing a shed number as a slip. A pressed plaque dips; a lit one (check mode, the
 * picked way) turns gold.
 */

export interface PlaqueItem {
  readonly id: string;
  readonly text: string;
  readonly isLit?: boolean;
}

const LIFT = 0.22;

function makePlaque(item: PlaqueItem, spot: Plan["plaques"][number], plan: Plan, palette: GamePalette) {
  const { gold, paperDeep } = palette;
  const { plaqueHeight } = plan;
  const { isCentre, screenX, screenY: otherScreenY } = spot;
  const { id, isLit } = item;
  const sign = label(item.text, { color: palette.ink, size: 0.3 }, plan.textScale);
  const width = sign.scale.x + 0.3;
  const group = pickable(new THREE.Group(), { plaque: id });
  group.position.copy(worldAtScreen(isCentre ? screenX : screenX - width / 2, otherScreenY - screenY * LIFT, 0));
  group.rotation.y = Math.PI / 4;
  const raft = makeBlock(width, 0.14, plaqueHeight / 0.82, { color: isLit ? gold : paperDeep, halftone: 0.3 }, 0.06);
  raft.position.y = 0.02;
  sign.position.y = LIFT;
  addAll(group, raft, sign, hitBox(width + 0.1, 0.5, plaqueHeight / 0.82 + 0.1));
  const life = { press: 9 };
  return {
    id,
    group,
    press: () => (life.press = 0),
    tick: (deltaSeconds: number, elapsed: number) => {
      life.press += deltaSeconds;
      raft.position.y =
        0.02 - Math.sin(Math.min(life.press * 10, Math.PI)) * 0.08 + Math.sin(elapsed * 1.5 + otherScreenY * 3) * 0.015;
    },
  };
}

interface PlaquesLife {
  key: string;
  plan: Plan | null;
  items: PlaqueItem[];
  list: ReturnType<typeof makePlaque>[];
  group: THREE.Group | null;
}

export function createPlaques(parent: THREE.Object3D, palette: GamePalette) {
  const life: PlaquesLife = { key: "", plan: null, items: [], list: [], group: null };

  const rebuild = () => {
    if (life.group) dropObject(life.group);
    const { plan } = life;
    if (!plan) return;
    const group = new THREE.Group();
    const makePlaquePlaqueItem = (plaqueItem: PlaqueItem, index: number) =>
      makePlaque(plaqueItem, plan.plaques[index] ?? plan.plaques[0], plan, palette);
    life.list = map(life.items, makePlaquePlaqueItem);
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

  const press = (id: string) => {
    const isPressedPlaque = (entry: Plaque) => entry.id === id;
    return life.list.find(isPressedPlaque)?.press();
  };
  const ids = () => map(life.items, "id");
  const tick = (deltaSeconds: number, elapsed: number) => {
    const tickPlaque = ({ tick }: Plaque) => tick(deltaSeconds, elapsed);
    return life.list.forEach(tickPlaque);
  };
  return { show, place, press, ids, tick };
}

export type PlaquesView = ReturnType<typeof createPlaques>;
