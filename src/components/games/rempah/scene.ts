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
/** Names shrink a little on tall screens, where the sea is narrow. */
const TALL_NAME = 0.85;

/**
 * How the boards show: on tall canvases one board at a time below the sea
 * (its head row has a tab to the other), with `perRow` lane pairs a row.
 */
export interface BoardMode {
  tall: boolean;
  perRow: number;
}

/** Builds the whole diorama of one level and returns the handles the session drives. */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const ui = { v: 1 };
  const mode: BoardMode = { tall: false, perRow: 2 };
  const layout = layoutOf(spec);
  const scenery = buildScenery(layout, palette);
  root.add(scenery.group);
  const harbours = new Map(
    map(spec.harbours, (h): [string, HarbourView] => {
      const view = makeHarbour(h, labels, palette);
      root.add(view.group);
      return [h.id, view];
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
  ship.moor(anchorOf(spec.start));
  root.add(ship.group);
  const ledger = createBoard(root, palette);
  const orders = createBoard(root, palette);

  const hover = makeMarker(palette.ink, 0.62);
  hover.visible = false;
  root.add(hover);
  const hoverTag = { sprite: null as THREE.Sprite | null, key: "" };
  /** World height just over a harbour's shown signs (or its roof). */
  const topOf = (id: string) => {
    const h = harbours.get(id);
    const tops = map(filter([...(h?.signs ?? []), ...(h?.flags ?? [])], "visible"), (s) => s.position.y + (s.scale.y / 2) * UPW);
    return Math.max(0.76, max(tops) ?? 0) + 0.03 * ui.v * UPW;
  };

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
    const s = makeTextSprite(text, { color: palette.paper, background: good ? palette.sage : palette.soga, border: palette.ink, size: TEXT.hover * ui.v });
    s.material.depthTest = false;
    s.renderOrder = 8;
    s.position.copy(anchorOf(id)).setY(topOf(id) + (TEXT.hover / 2) * ui.v * UPW);
    root.add(s);
    hoverTag.sprite = s;
  };

  /** The sea part of the frame (only the playable items are framed; scenery may be cropped). */
  const seaBox = () => unionBox([...map([...harbours.values()], (h) => harbourBox(h, ui.v, !!spec.write, !mode.tall)), ...map([...spots.values()], "box")]);

  const seasonSigns = map(spec.seasons ?? [], ({ pair }) => ({ key: pairKey(pair), at: map(ALONG, (t) => toScreen(curveOf(pair).getPoint(t).setY(0.42))) }));

  /** New text scale for every sign (in place; the hover sign comes back at the next hover). */
  const setUi = (v: number) => {
    ui.v = v;
    const placed = placeSigns([...harbours.values()], v, mode.tall ? TALL_NAME : 1, !!spec.write, seasonSigns);
    forEach(placed, (spot) => spots.set(spot.key, spot));
    forEach([ledger, orders, lanes], (b) => b.setUi(v));
    setHoverTag(null, "", true);
  };

  const tick = (dt: number, elapsed: number) => {
    [...harbours.values()].forEach((h, i) => h.tick(elapsed, i));
    lanes.tick(dt);
    ship.tick(elapsed);
    scenery.tick(elapsed);
  };

  return { layout, harbours, lanes, ship, ledger, orders, hover, anchorOf, curveOf, setHoverTag, setUi, seaBox, mode, tick };
}

export type Scene = ReturnType<typeof buildScene>;
