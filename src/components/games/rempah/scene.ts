import * as THREE from "three";
import { flatMap, map, max } from "lodash-es";
import { makeMarker, makeTextSprite } from "../engine";
import type { IsoStage } from "../engine";
import { createBoard } from "./board";
import { screenBox } from "./frame";
import { makeHarbour, NAME_Y, type HarbourView } from "./harbour";
import { createLanes, laneCurve } from "./lanes";
import { layoutOf, LOOP_R, TEXT, tileOf } from "./layout";
import { buildScenery } from "./scenery";
import { makeShip } from "./ship";
import type { Labels, Pair, Spec } from "./types";

/** Builds the whole diorama of one level and returns the handles the session drives. */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, ui = 1) {
  const { palette, root } = stage;
  const layout = layoutOf(spec);
  const scenery = buildScenery(layout, palette);
  root.add(scenery.group);
  const harbours = new Map(
    map(spec.harbours, (h): [string, HarbourView] => {
      const view = makeHarbour(h, labels, palette, ui);
      root.add(view.group);
      return [h.id, view];
    })
  );
  const anchorOf = (id: string) => tileOf(spec, id);
  const lanes = createLanes(root, palette, anchorOf, ui);
  const curveOf = ([a, b]: Pair) => laneCurve(anchorOf(a), anchorOf(b));
  const ship = makeShip(palette);
  ship.moor(anchorOf(spec.start));
  root.add(ship.group);
  const ledger = createBoard(root, palette, ui);
  const orders = createBoard(root, palette, ui);

  const hover = makeMarker(palette.ink, 0.62);
  hover.visible = false;
  root.add(hover);
  const hoverTag = { sprite: null as THREE.Sprite | null, key: "" };

  /** A small sign above the hovered harbour (what a click there would do). */
  const setHoverTag = (id: string | null, text: string, good: boolean) => {
    const key = id ? `${id}|${text}|${good}` : "";
    if (key === hoverTag.key) return;
    hoverTag.key = key;
    if (hoverTag.sprite) {
      hoverTag.sprite.removeFromParent();
      hoverTag.sprite.material.map?.dispose();
      hoverTag.sprite.material.dispose();
      hoverTag.sprite = null;
    }
    if (!id) return;
    const s = makeTextSprite(text, { color: palette.paper, background: good ? palette.sage : palette.soga, border: palette.ink, size: TEXT.hover * ui });
    s.material.depthTest = false;
    s.renderOrder = 8;
    s.position.copy(anchorOf(id)).setY(NAME_Y + 0.55 * ui);
    s.userData.noFrame = true;
    root.add(s);
    hoverTag.sprite = s;
  };

  /** The sea part of the frame: harbours with their signs, circuits round them and room for the hover sign. */
  const reach = flatMap(spec.harbours, ({ at: [x, z] }) => [
    new THREE.Vector3(x, NAME_Y + 0.75 * ui, z),
    new THREE.Vector3(x - LOOP_R, 0, z),
    new THREE.Vector3(x + LOOP_R, 0, z),
    new THREE.Vector3(x, 0, z - LOOP_R),
    new THREE.Vector3(x, 0, z + LOOP_R),
  ]);
  const islands = () => map([...harbours.values()], "group");
  const seaBox = () => screenBox(islands(), reach);

  /**
   * Hangs the panels beside the sea, given the largest size the ledger takes
   * in any task: on wide screens a column right of the sea (ledger above the
   * orders), on portrait screens a row below it.
   */
  const arrange = (ledgerSizes: { w: number; h: number }[]) => {
    const sea = seaBox();
    const gap = 0.3 * ui;
    const tallest = max(map(ledgerSizes, "h")) ?? 0;
    const widest = max(map(ledgerSizes, "w")) ?? 0;
    if (ui > 1) {
      ledger.place(sea.sx0, sea.sy0 - gap);
      orders.place(sea.sx0 + widest + gap, sea.sy0 - gap);
      return;
    }
    ledger.place(sea.sx1 + gap, sea.sy1);
    orders.place(sea.sx1 + gap, sea.sy1 - tallest - gap);
  };

  /** Only the playable items are framed; scenery may be cropped. */
  const frameBox = () => screenBox([...islands(), ledger.group, orders.group], reach);

  const tick = (dt: number, elapsed: number) => {
    [...harbours.values()].forEach((h, i) => h.tick(elapsed, i));
    lanes.tick(dt);
    ship.tick(elapsed);
    scenery.tick(elapsed);
  };

  return { layout, harbours, lanes, ship, ledger, orders, hover, anchorOf, curveOf, setHoverTag, arrange, frameBox, tick };
}

export type Scene = ReturnType<typeof buildScene>;
