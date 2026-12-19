import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { badgeSprite, disposeSprite, lineSprite, ROW_PX, type RowStyle } from "./panel";
import { badge } from "./text";
import { PROPS, type Labels, type Prop } from "./types";
import type { Stamp } from "./state";
import { addAll } from "@/lib/three-add";

/**
 * The contract board on the pier: the merchant's name, at most one note
 * (exact count or forbidden ribbons) and the seven badges, each a row with
 * its own shape (so it never relies on colour), glyph, name and a tag saying
 * what the contract asks ("harus" / "jangan") and how the last inspection went.
 */

export type Demand = "must" | "not" | "idle";

const SIDES: Record<Prop, number> = { reflexive: 40, irreflexive: 4, symmetric: 6, antisymmetric: 5, asymmetric: 3, transitive: 8, connected: 7 };
const WIDTH_PX = 620;
const SLOTS = 9;
const BOTTOM = 0.2;
const WOOD = "#7a4f2e";

export interface BoardState {
  readonly head: string;
  readonly notes: string[];
  readonly demands: Record<Prop, Demand>;
  readonly stamps: Partial<Record<Prop, Stamp>>;
}

interface BoardHeld {
  sprites: THREE.Sprite[];
  key: string;
  rows: Partial<Record<Prop, THREE.Sprite>>;
  hover: Prop | null;
}

export function buildBoard(labels: Labels, palette: GamePalette, base: THREE.Vector3) {
  const { sage, soga, nila, clay, paperDeep, inkSoft, paper, gold } = palette;
  const { stampPass, stampFail, tagMust, tagMustNot } = labels;
  const group = new THREE.Group();
  group.position.copy(base);
  const rowH = 0.46;
  const width = (rowH * WIDTH_PX) / ROW_PX;
  const step = (rowH * Math.sqrt(6)) / 2;
  /** Height of slot i (0 = top row), so the rows stack straight up on screen. */
  const slotY = (index: number) => BOTTOM + (SLOTS - index - 0.5) * step;
  const backing = new THREE.Sprite(new THREE.SpriteMaterial({ color: WOOD, depthTest: false, depthWrite: false }));
  backing.scale.set(width + 0.18, SLOTS * rowH + 0.18, 1);
  backing.position.y = slotY((SLOTS - 1) / 2);
  backing.renderOrder = 7;
  const legMat = makeRisoMaterial({ color: WOOD, halftone: 0.3 });
  const legs = map([-1, 1], (k) => {
    const leg = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, BOTTOM + 0.6, 6), legMat));
    leg.position.set(k * 0.72, (BOTTOM + 0.6) / 2, -k * 0.72);
    return leg;
  });
  group.add(backing, ...legs);
  const style = (fill: string, ink = palette.ink): RowStyle => ({ width: WIDTH_PX, fill, ink });
  const held: BoardHeld = { sprites: [], key: "", rows: {}, hover: null };

  const tagOf = (demand: Demand, stamp: Stamp) => {
    const mark = match(stamp)
      .with("pass", () => ` ${stampPass}`)
      .with("fail", () => ` ${stampFail}`)
      .with("none", () => "")
      .exhaustive();
    const fill = match(stamp)
      .with("pass", () => sage)
      .with("fail", () => soga)
      .with("none", () => (demand === "must" ? nila : clay))
      .exhaustive();
    return { tag: demand === "idle" ? "" : `${demand === "must" ? tagMust : tagMustNot}${mark}`, tagFill: fill };
  };

  const rowOf = (prop: Prop, demand: Demand, stamp: Stamp) => {
    const isIdle = demand === "idle";
    const face = match(demand)
      .with("must", () => nila)
      .with("not", () => soga)
      .with("idle", () => paperDeep)
      .exhaustive();
    const row = { sides: SIDES[prop], glyph: badge(labels, "glyph", prop), name: badge(labels, "name", prop), face, glyphInk: isIdle ? inkSoft : paper, tagInk: paper, ...tagOf(demand, stamp) };
    return pickable(badgeSprite(row, style(isIdle ? paperDeep : paper, isIdle ? inkSoft : palette.ink), rowH), { badge: prop });
  };

  const set = (boardState: BoardState) => {
    const key = JSON.stringify(boardState);
    if (key === held.key) return;
    held.key = key;
    forEach(held.sprites, (sprite) => {
      sprite.removeFromParent();
      disposeSprite(sprite);
    });
    const head = lineSprite(boardState.head, style(soga, paper), rowH);
    const notes = map(boardState.notes.slice(0, 1), (note) => lineSprite(note, style(gold), rowH));
    const rows = map(PROPS, (p) => rowOf(p, boardState.demands[p], boardState.stamps[p] ?? "none"));
    forEach([head, ...notes], ({ position }, index) => (position.y = slotY(index)));
    forEach(rows, ({ position }, index) => (position.y = slotY(SLOTS - PROPS.length + index)));
    held.rows = fromPairs(map(PROPS, (p, index) => [p, rows[index]]));
    held.sprites = [head, ...notes, ...rows];
    addAll(group, ...held.sprites);
    setHover(held.hover);
  };

  /** The hovered badge row grows a little. */
  const setHover = (prop: Prop | null) => {
    held.hover = prop;
    PROPS.forEach((p) => held.rows[p]?.scale.set(width * (p === prop ? 1.05 : 1), rowH * (p === prop ? 1.05 : 1), 1));
  };

  /** The whole board grows on portrait phones. */
  const setUi = (ui: number) => group.scale.setScalar(ui);

  return { group, set, setHover, setUi };
}

export type Board = ReturnType<typeof buildBoard>;
