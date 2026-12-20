import * as THREE from "three";
import { map, range } from "lodash-es";
import {  } from "ts-pattern";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { windowFor, type Plan } from "./layout";
import { makePanel, type Panel } from "./panel";
import { makeRopes } from "./ropes";
import { makeRow, type RowContent, type RowView } from "./rows";
import { buildScenery } from "./scenery";
import { windowOf } from "./sets";
import { dropObject } from "./sprites";
import type { Target } from "./state";
import { buttonText, number } from "./text";
import type { Labels, Step, Row, SetRow, Card } from "./types";
import type { ButtonId } from "./panel-plan";

/**
 * Builds the feast for one step: the courtyard, the rows, the ropes and the
 * panel. `place` lays everything out by a plan (wide or tall canvas, text
 * scale, the step's rows) and rebuilds the pieces whose sizes follow it.
 */

export const SITE_TURN = Math.PI / 4;

const createItem = (x: number) => ({ id: String(x), text: number(x) });

/** What each row of a step shows (endless sets: the window, ghosts beyond it). */
export function rowContents(step: Step, labels: Labels, isTall: boolean): RowContent[] {
  const { emptyRow, dots } = labels;
  const base = { empty: emptyRow, dots };
  if (step.kind !== "aturan") {
    const describeFiniteRow = ({ kind, sign, items }: Row) => ({ ...base, kind, sign, items, ghosts: {} });
    return map(step.rows, describeFiniteRow);
  }
  const createRowContent = ({ set, kind, sign }: SetRow): RowContent => {
    const hasTwo = set === "int";
    const windowSize = windowFor(set, isTall);
    const wide = windowOf(set, windowSize + (hasTwo ? 4 : 2));
    const items = map(windowOf(set, windowSize), createItem);
    const ghosts: Record<number, string> = hasTwo
      ? {
          [-2]: number(wide[0]),
          [-1]: number(wide[1]),
          1: number(wide[wide.length - 2]),
          2: number(wide[wide.length - 1]),
        }
      : { 1: number(wide[windowSize]), 2: number(wide[windowSize + 1]) };
    return { ...base, kind, sign, items, ghosts };
  };
  return map(step.rows, createRowContent);
}

interface LayerState {
  plan: Plan | null;
  rows: RowView[];
  panel: Panel | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

const dropExistingGroup = (group: THREE.Group | undefined) => group && dropObject(group);

export function buildScene(stage: IsometricStage, labels: Labels) {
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
    [...map(layer.rows, "group"), layer.panel?.group, layer.scenery?.group].forEach(dropExistingGroup);
    const contents = rowContents(plan.step, labels, isTall);
    const createRow = (index: number) =>
      makeRow(index, plan.rows.rows[index], contents[index], palette, isTall, plan.textScale);
    const rows = map(range(contents.length), createRow);
    const readCardRule = ({ rule }: Card) => rules[rule];
    const cards = plan.step.kind === "aturan" ? map(plan.step.cards, readCardRule) : [];
    const readButtonText = (id: ButtonId) => buttonText(labels, id);
    const panel = makePanel(plan.panel, plan.textScale, palette, { cards, button: readButtonText, cross: crossMark });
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
