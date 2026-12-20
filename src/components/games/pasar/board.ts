import * as THREE from "three";
import { constant, forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { badgeSprite, lineSprite, ROW_PIXELS, type RowStyle } from "./panel";
import { badge } from "./text";
import { PROPS, type Labels, type Prop } from "./types";
import type { Stamp } from "./state";
import { addAll } from "@/lib/three-add";
import type { BoardHeld, Index } from "./board-types";
import { BOTTOM, discardSprite, SIDES, SLOTS, WIDTH_PIXELS } from "./board-helpers";

/**
 * The contract board on the pier: the merchant's name, at most one note
 * (exact count or forbidden ribbons) and the seven badges, each a row with
 * its own shape (so it never relies on colour), glyph, name and a tag saying
 * what the contract asks ("harus" / "jangan") and how the last inspection went.
 */

export type Demand = "must" | "not" | "idle";
const WOOD = "#7a4f2e";

export interface BoardState {
  readonly head: string;
  readonly notes: string[];
  readonly demands: Record<Prop, Demand>;
  readonly stamps: Partial<Record<Prop, Stamp>>;
}

export function buildBoard(labels: Labels, palette: GamePalette, base: THREE.Vector3) {
  const { sage, soga, nila, clay, paperDeep, inkSoft, paper, gold } = palette;
  const { stampPass, stampFail, tagMust, tagMustNot } = labels;
  const group = new THREE.Group();
  group.position.copy(base);
  const rowHeight = 0.46;
  const width = (rowHeight * WIDTH_PIXELS) / ROW_PIXELS;
  const step = (rowHeight * Math.sqrt(6)) / 2;
  /** Height of slot i (0 = top row), so the rows stack straight up on screen. */
  const slotY = (index: number) => BOTTOM + (SLOTS - index - 0.5) * step;
  const backing = new THREE.Sprite(new THREE.SpriteMaterial({ color: WOOD, depthTest: false, depthWrite: false }));
  backing.scale.set(width + 0.18, SLOTS * rowHeight + 0.18, 1);
  backing.position.y = slotY((SLOTS - 1) / 2);
  backing.renderOrder = 7;
  const legMaterial = makeRisoMaterial({ color: WOOD, halftone: 0.3 });
  const createLeg = (side: number) => {
    const leg = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, BOTTOM + 0.6, 6), legMaterial));
    leg.position.set(side * 0.72, (BOTTOM + 0.6) / 2, -side * 0.72);
    return leg;
  };
  const legs = map([-1, 1], createLeg);
  group.add(backing, ...legs);
  const style = (fill: string, ink = palette.ink): RowStyle => ({ width: WIDTH_PIXELS, fill, ink });
  const held: BoardHeld = { sprites: [], key: "", rows: {}, hover: null };

  const tagOf = (demand: Demand, stamp: Stamp) => {
    const mark = match(stamp)
      .with("pass", constant(` ${stampPass}`))
      .with("fail", constant(` ${stampFail}`))
      .with("none", constant(""))
      .exhaustive();
    const whenNone = () => (demand === "must" ? nila : clay);
    const fill = match(stamp)
      .with("pass", constant(sage))
      .with("fail", constant(soga))
      .with("none", whenNone)
      .exhaustive();
    return { tag: demand === "idle" ? "" : `${demand === "must" ? tagMust : tagMustNot}${mark}`, tagFill: fill };
  };

  const rowOf = (prop: Prop, demand: Demand, stamp: Stamp) => {
    const isIdle = demand === "idle";
    const face = match(demand)
      .with("must", constant(nila))
      .with("not", constant(soga))
      .with("idle", constant(paperDeep))
      .exhaustive();
    const row = {
      sides: SIDES[prop],
      glyph: badge(labels, "glyph", prop),
      name: badge(labels, "name", prop),
      face,
      glyphInk: isIdle ? inkSoft : paper,
      tagInk: paper,
      ...tagOf(demand, stamp),
    };
    return pickable(badgeSprite(row, style(isIdle ? paperDeep : paper, isIdle ? inkSoft : palette.ink), rowHeight), {
      badge: prop,
    });
  };

  const set = (boardState: BoardState) => {
    const key = JSON.stringify(boardState);
    if (key === held.key) return;
    held.key = key;
    forEach(held.sprites, discardSprite);
    const head = lineSprite(boardState.head, style(soga, paper), rowHeight);
    const createNote = (note: string) => lineSprite(note, style(gold), rowHeight);
    const notes = map(boardState.notes.slice(0, 1), createNote);
    const createRow = (prop: Prop) => rowOf(prop, boardState.demands[prop], boardState.stamps[prop] ?? "none");
    const rows = map(PROPS, createRow);
    const placeHeadLine = ({ position }: THREE.Sprite, index: number) => (position.y = slotY(index));
    forEach([head, ...notes], placeHeadLine);
    const placeBadgeRow = ({ position }: THREE.Sprite, index: number) =>
      (position.y = slotY(SLOTS - PROPS.length + index));
    forEach(rows, placeBadgeRow);
    const pairBadgeWithRow = (prop: Prop, index: Index) => [prop, rows[index]];
    held.rows = fromPairs(map(PROPS, pairBadgeWithRow));
    held.sprites = [head, ...notes, ...rows];
    addAll(group, ...held.sprites);
    setHover(held.hover);
  };

  /** The hovered badge row grows a little. */
  const setHover = (prop: Prop | null) => {
    held.hover = prop;
    const setScale = (otherProp: Prop) =>
      held.rows[otherProp]?.scale.set(
        width * (otherProp === prop ? 1.05 : 1),
        rowHeight * (otherProp === prop ? 1.05 : 1),
        1
      );
    PROPS.forEach(setScale);
  };

  /** The whole board grows on portrait phones. */
  const setUi = (ui: number) => group.scale.setScalar(ui);

  return { group, set, setHover, setUi };
}

export type Board = ReturnType<typeof buildBoard>;
