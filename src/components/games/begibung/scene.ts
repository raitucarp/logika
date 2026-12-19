import * as THREE from "three";
import { map, range } from "lodash-es";
import {  } from "ts-pattern";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { windowFor, type Plan } from "./layout";
import { makePanel, type Panel } from "./panel";
import { makeRopes } from "./ropes";
import { makeRow, type RowContent, type RowView } from "./rows";
import { buildScenery } from "./scenery";
import { windowOf } from "./sets";
import { dropObject } from "./sprites";
import type { Target } from "./state";
import { buttonText, num } from "./text";
import type { Labels, Step } from "./types";

/**
 * Builds the feast for one step: the courtyard, the rows, the ropes and the
 * panel. `place` lays everything out by a plan (wide or tall canvas, text
 * scale, the step's rows) and rebuilds the pieces whose sizes follow it.
 */

export const SITE_TURN = Math.PI / 4;

/** What each row of a step shows (endless sets: the window, ghosts beyond it). */
export function rowContents(step: Step, labels: Labels, isTall: boolean): RowContent[] {
  const { emptyRow, dots } = labels;
  const base = { empty: emptyRow, dots };
  if (step.kind !== "aturan") return map(step.rows, ({ kind, sign, items }) => ({ ...base, kind, sign, items, ghosts: {} }));
  return map(step.rows, ({ set, kind, sign }): RowContent => {
    const hasTwo = set === "int";
    const n = windowFor(set, isTall);
    const wide = windowOf(set, n + (hasTwo ? 4 : 2));
    const items = map(windowOf(set, n), (x) => ({ id: String(x), text: num(x) }));
    const ghosts: Record<number, string> = hasTwo ? { [-2]: num(wide[0]), [-1]: num(wide[1]), 1: num(wide[wide.length - 2]), 2: num(wide[wide.length - 1]) } : { 1: num(wide[n]), 2: num(wide[n + 1]) };
    return { ...base, kind, sign, items, ghosts };
  });
}

interface LayerState {
  plan: Plan | null;
  rows: RowView[];
  panel: Panel | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

export function buildScene(stage: IsoStage, labels: Labels) {
  const { rules, crossMark } = labels;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.46);
  hover.visible = false;
  const ropes = makeRopes(palette);
  site.add(hover, ropes.group);
  const layer: LayerState = {
    plan: null,
    rows: [],
    panel: null,
    scenery: null,
  };

  const place = (plan: Plan) => {
    const { isTall } = plan;
    [...map(layer.rows, "group"), layer.panel?.group, layer.scenery?.group].forEach((group) => group && dropObject(group));
    const contents = rowContents(plan.step, labels, isTall);
    const rows = map(range(contents.length), (r) => makeRow(r, plan.rows.rows[r], contents[r], palette, isTall, plan.k));
    const cards = plan.step.kind === "aturan" ? map(plan.step.cards, ({ rule }) => rules[rule]) : [];
    const panel = makePanel(plan.panel, plan.k, palette, { cards, button: (id) => buttonText(labels, id), cross: crossMark });
    const scenery = buildScenery(plan.scenery, palette);
    site.add(scenery.group, ...map(rows, "group"), panel.group);
    ropes.reset();
    Object.assign(layer, { plan, rows, panel, scenery });
  };

  /** Where a target stands (site frame), for the hover ring and floating text. */
  const where = (target: Target): THREE.Vector3 | null => {
    const { button, key, item, card } = target;
    if (item) return layer.rows[item.row]?.byId.get(item.id)?.group.position.clone() ?? null;
    const { panel } = layer;
    const pieceOf = () => {
      if (button) return panel?.button(button);
      if (key) return panel?.key(key);
      return card === undefined ? undefined : panel?.cards[card];
    };
    const piece = pieceOf();
    return piece ? piece.group.position.clone() : null;
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const tick = (deltaSeconds: number, elapsed: number, isEager: boolean) => {
    layer.scenery?.tick(deltaSeconds, elapsed, isEager);
    layer.panel?.tick(deltaSeconds);
  };

  return { site, hover, ropes, layer, palette, where, world, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
