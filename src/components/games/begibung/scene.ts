import * as THREE from "three";
import { map, range } from "lodash-es";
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
export function rowContents(step: Step, labels: Labels, tall: boolean): RowContent[] {
  const base = { empty: labels.emptyRow, dots: labels.dots };
  if (step.kind !== "aturan") return map(step.rows, (r) => ({ ...base, kind: r.kind, sign: r.sign, items: r.items, ghosts: {} }));
  return map(step.rows, (r): RowContent => {
    const two = r.set === "int";
    const n = windowFor(r.set, tall);
    const wide = windowOf(r.set, n + (two ? 4 : 2));
    const items = map(windowOf(r.set, n), (x) => ({ id: String(x), text: num(x) }));
    const ghosts: Record<number, string> = two ? { [-2]: num(wide[0]), [-1]: num(wide[1]), 1: num(wide[wide.length - 2]), 2: num(wide[wide.length - 1]) } : { 1: num(wide[n]), 2: num(wide[n + 1]) };
    return { ...base, kind: r.kind, sign: r.sign, items, ghosts };
  });
}

export function buildScene(stage: IsoStage, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.46);
  hover.visible = false;
  const ropes = makeRopes(palette);
  site.add(hover, ropes.group);
  const layer = {
    plan: null as Plan | null,
    rows: [] as RowView[],
    panel: null as Panel | null,
    scenery: null as ReturnType<typeof buildScenery> | null,
  };

  const place = (plan: Plan) => {
    [...map(layer.rows, "group"), layer.panel?.group, layer.scenery?.group].forEach((g) => g && dropObject(g));
    const contents = rowContents(plan.step, labels, plan.tall);
    const rows = map(range(contents.length), (r) => makeRow(r, plan.rows.rows[r], contents[r], palette, plan.tall, plan.k));
    const cards = plan.step.kind === "aturan" ? map(plan.step.cards, (c) => labels.rules[c.rule]) : [];
    const panel = makePanel(plan.panel, plan.k, palette, { cards, button: (id) => buttonText(labels, id), cross: labels.crossMark });
    const scenery = buildScenery(plan.scenery, palette);
    site.add(scenery.group, ...map(rows, "group"), panel.group);
    ropes.reset();
    Object.assign(layer, { plan, rows, panel, scenery });
  };

  /** Where a target stands (site frame), for the hover ring and floating text. */
  const where = (t: Target): THREE.Vector3 | null => {
    const it = t.item;
    if (it) return layer.rows[it.row]?.byId.get(it.id)?.group.position.clone() ?? null;
    const p = layer.panel;
    const piece = t.button ? p?.button(t.button) : t.key ? p?.key(t.key) : t.card !== undefined ? p?.cards[t.card] : undefined;
    return piece ? piece.group.position.clone() : null;
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  const tick = (dt: number, elapsed: number, eager: boolean) => {
    layer.scenery?.tick(dt, elapsed, eager);
    layer.panel?.tick(dt);
  };

  return { site, hover, ropes, layer, palette, where, world, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
