import { filter, forEach, map, max } from "lodash-es";
import { makeMarker, makeTextSprite } from "../engine";
import type { IsometricStage } from "../engine";
import { createBoard } from "./board";
import { toScreen } from "./frame";
import { makeHarbour } from "./harbour";
import { type HarbourView } from "./harbour-parts";
import { createLanes } from "./lanes";
import { laneCurve } from "./lane-curve";
import { layoutOf, TEXT, tileOf } from "./layout";
import { buildScenery } from "./scenery";
import { ALONG, placeSigns } from "./names";
import { harbourBox, unionBox, type SignSpot } from "./sign-boxes";
import { pairKey } from "./rules";
import { makeShip } from "./ship";
import type { Labels, Pair, Specification, HarbourSpecification, SeasonSpecification } from "./types";
import { BoardMode, createTop, HoverTagState, RescaleSignsInput, UPW } from "./board-mode";

/** Builds the whole diorama of one level and returns the handles the session drives. */
export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { start, write, seasons } = specification;
  const { palette, root } = stage;
  const ui = { textScale: 1 };
  const mode: BoardMode = { isTall: false, perRow: 2, pageRows: Infinity };
  const layout = layoutOf(specification);
  const scenery = buildScenery(layout, palette);
  root.add(scenery.group);
  const buildHarbourEntry = (harbour: HarbourSpecification): [string, HarbourView] => {
    const view = makeHarbour(harbour, labels, palette);
    root.add(view.group);
    return [harbour.id, view];
  };
  const harbours = new Map(map(specification.harbours, buildHarbourEntry));
  const anchorOf = (id: string) => tileOf(specification, id);
  const curveOf = ([first, second]: Pair) => laneCurve(anchorOf(first), anchorOf(second));
  const spots = new Map<string, SignSpot>();
  /** A season sign over its lane (moved along it or lifted off the islands when they are in the way). */
  const signAt = (pair: Pair) => {
    const spot = spots.get(pairKey(pair));
    return curveOf(pair)
      .getPoint(spot?.progress ?? 0.5)
      .setY(0.42 + (spot?.lift ?? 0) * UPW);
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
    const tops = map(filter([...(harbourView?.signs() ?? []), ...(harbourView?.flags ?? [])], "visible"), createTop);
    return Math.max(0.76, max(tops) ?? 0) + 0.03 * ui.textScale * UPW;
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
    const sprite = makeTextSprite(text, {
      color: palette.paper,
      background: isGood ? palette.sage : palette.soga,
      border: palette.ink,
      size: TEXT.hover * ui.textScale,
    });
    sprite.material.depthTest = false;
    sprite.renderOrder = 8;
    sprite.position.copy(anchorOf(id)).setY(topOf(id) + (TEXT.hover / 2) * ui.textScale * UPW);
    root.add(sprite);
    hoverTag.sprite = sprite;
  };

  /** The sea part of the frame (only the playable items are framed; scenery may be cropped). */
  const seaBox = () => {
    const measureHarbourBox = (harbourView: HarbourView) =>
      harbourBox(harbourView, ui.textScale, !!write, !mode.isTall);
    return unionBox([...map([...harbours.values()], measureHarbourBox), ...map([...spots.values()], "box")]);
  };
  const createSeasonSign = ({ pair }: SeasonSpecification) => {
    const toLaneScreenPoint = (progress: number) => toScreen(curveOf(pair).getPoint(progress).setY(0.42));
    return { key: pairKey(pair), at: map(ALONG, toLaneScreenPoint) };
  };

  const seasonSigns = map(seasons ?? [], createSeasonSign);

  /** New text scale for every sign (in place; the hover sign comes back at the next hover). */
  const setUi = (textScale: number) => {
    ui.textScale = textScale;
    const placed = placeSigns([...harbours.values()], textScale, mode.isTall, !!write, seasonSigns);
    const setSpots = (spot: SignSpot) => spots.set(spot.key, spot);
    forEach(placed, setSpots);
    const rescaleSigns = ({ setUi }: RescaleSignsInput) => setUi(textScale);
    forEach([ledger, orders, lanes], rescaleSigns);
    setHoverTag(null, "", true);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    const tickHarbour = ({ tick }: HarbourView, index: number) => tick(elapsed, index);
    [...harbours.values()].forEach(tickHarbour);
    lanes.tick(deltaSeconds);
    ship.tick(elapsed);
    scenery.tick(elapsed);
  };

  return {
    layout,
    harbours,
    lanes,
    ship,
    ledger,
    orders,
    hover,
    anchorOf,
    curveOf,
    setHoverTag,
    setUi,
    seaBox,
    mode,
    tick,
  };
}

export type Scene = ReturnType<typeof buildScene>;
