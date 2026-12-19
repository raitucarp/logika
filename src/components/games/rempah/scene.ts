import * as THREE from "three";
import { filter, forEach, map, max } from "lodash-es";
import { makeMarker, makeTextSprite } from "../engine";
import type { IsoStage } from "../engine";
import { createBoard } from "./board";
import { toScreen } from "./frame";
import { makeHarbour, type HarbourView } from "./harbour";
import { createLanes, laneCurve } from "./lanes";
import { layoutOf, TEXT, tileOf } from "./layout";
import { buildScenery } from "./scenery";
import { ALONG, harbourBox, placeSigns, unionBox, type SignSpot } from "./names";
import { pairKey } from "./rules";
import { makeShip } from "./ship";
import type { Labels, Pair, Spec } from "./types";

/** World height per screen unit upwards. */
const UPW = Math.sqrt(6) / 2;

/**
 * How the boards show: on tall canvases one sheet at a time below the sea
 * (ledger pages of at most `pageRows` rows, then the orders), with `perRow`
 * lane pairs a row.
 */
export interface BoardMode {
  isTall: boolean;
  perRow: number;
  pageRows: number;
}

interface HoverTagState {
  sprite: THREE.Sprite | null;
  key: string;
}

/** Builds the whole diorama of one level and returns the handles the session drives. */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { start, write, seasons } = spec;
  const { palette, root } = stage;
  const ui = { v: 1 };
  const mode: BoardMode = { isTall: false, perRow: 2, pageRows: Infinity };
  const layout = layoutOf(spec);
  const scenery = buildScenery(layout, palette);
  root.add(scenery.group);
  const harbours = new Map(
    map(spec.harbours, (harbour): [string, HarbourView] => {
      const view = makeHarbour(harbour, labels, palette);
      root.add(view.group);
      return [harbour.id, view];
    })
  );
  const anchorOf = (id: string) => tileOf(spec, id);
  const curveOf = ([a, b]: Pair) => laneCurve(anchorOf(a), anchorOf(b));
  const spots = new Map<string, SignSpot>();
  /** A season sign over its lane (moved along it or lifted off the islands when they are in the way). */
  const signAt = (pair: Pair) => {
    const spot = spots.get(pairKey(pair));
    return curveOf(pair).getPoint(spot?.t ?? 0.5).setY(0.42 + (spot?.lift ?? 0) * UPW);
  };
  const lanes = createLanes(root, palette, anchorOf, signAt);
  const ship = makeShip(palette);
  ship.moor(anchorOf(start));
  root.add(ship.group);
  const ledger = createBoard(root, palette);
  const orders = createBoard(root, palette);

  const hover = makeMarker(palette.ink, 0.62);
  hover.visible = false;
  root.add(hover);
  const hoverTag: HoverTagState = { sprite: null, key: "" };
  /** World height just over a harbour's shown signs (or its roof). */
  const topOf = (id: string) => {
    const harbourView = harbours.get(id);
    const tops = map(filter([...(harbourView?.signs() ?? []), ...(harbourView?.flags ?? [])], "visible"), ({ position, scale }) => position.y + (scale.y / 2) * UPW);
    return Math.max(0.76, max(tops) ?? 0) + 0.03 * ui.v * UPW;
  };

  /** A small sign above the hovered harbour (what a click there would do). */
  const setHoverTag = (id: string | null, text: string, isGood: boolean) => {
    const key = id ? `${id}|${text}|${isGood}` : "";
    if (key === hoverTag.key) return;
    hoverTag.key = key;
    if (hoverTag.sprite) {
      hoverTag.sprite.removeFromParent();
      hoverTag.sprite.material.map?.dispose();
      hoverTag.sprite.material.dispose();
      hoverTag.sprite = null;
    }
    if (!id) return;
    const sprite = makeTextSprite(text, { color: palette.paper, background: isGood ? palette.sage : palette.soga, border: palette.ink, size: TEXT.hover * ui.v });
    sprite.material.depthTest = false;
    sprite.renderOrder = 8;
    sprite.position.copy(anchorOf(id)).setY(topOf(id) + (TEXT.hover / 2) * ui.v * UPW);
    root.add(sprite);
    hoverTag.sprite = sprite;
  };

  /** The sea part of the frame (only the playable items are framed; scenery may be cropped). */
  const seaBox = () => unionBox([...map([...harbours.values()], (harbourView) => harbourBox(harbourView, ui.v, !!write, !mode.isTall)), ...map([...spots.values()], "box")]);

  const seasonSigns = map(seasons ?? [], ({ pair }) => ({ key: pairKey(pair), at: map(ALONG, (t) => toScreen(curveOf(pair).getPoint(t).setY(0.42))) }));

  /** New text scale for every sign (in place; the hover sign comes back at the next hover). */
  const setUi = (v: number) => {
    ui.v = v;
    const placed = placeSigns([...harbours.values()], v, mode.isTall, !!write, seasonSigns);
    forEach(placed, (spot) => spots.set(spot.key, spot));
    forEach([ledger, orders, lanes], ({ setUi }) => setUi(v));
    setHoverTag(null, "", true);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    [...harbours.values()].forEach(({ tick }, index) => tick(elapsed, index));
    lanes.tick(deltaSeconds);
    ship.tick(elapsed);
    scenery.tick(elapsed);
  };

  return { layout, harbours, lanes, ship, ledger, orders, hover, anchorOf, curveOf, setHoverTag, setUi, seaBox, mode, tick };
}

export type Scene = ReturnType<typeof buildScene>;
