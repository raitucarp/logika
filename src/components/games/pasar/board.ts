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
  head: string;
  notes: string[];
  demands: Record<Prop, Demand>;
  stamps: Partial<Record<Prop, Stamp>>;
}

export function buildBoard(labels: Labels, palette: GamePalette, base: THREE.Vector3) {
  const group = new THREE.Group();
  group.position.copy(base);
  const rowH = 0.46;
  const width = (rowH * WIDTH_PX) / ROW_PX;
  const step = (rowH * Math.sqrt(6)) / 2;
  /** Height of slot i (0 = top row), so the rows stack straight up on screen. */
  const slotY = (i: number) => BOTTOM + (SLOTS - i - 0.5) * step;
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
  const held = { sprites: [] as THREE.Sprite[], key: "", rows: {} as Partial<Record<Prop, THREE.Sprite>>, hover: null as Prop | null };

  const tagOf = (d: Demand, s: Stamp) => {
    const mark = match(s)
      .with("pass", () => ` ${labels.stampPass}`)
      .with("fail", () => ` ${labels.stampFail}`)
      .with("none", () => "")
      .exhaustive();
    const fill = match(s)
      .with("pass", () => palette.sage)
      .with("fail", () => palette.soga)
      .with("none", () => (d === "must" ? palette.nila : palette.clay))
      .exhaustive();
    return { tag: d === "idle" ? "" : `${d === "must" ? labels.tagMust : labels.tagMustNot}${mark}`, tagFill: fill };
  };

  const rowOf = (prop: Prop, d: Demand, s: Stamp) => {
    const idle = d === "idle";
    const face = match(d)
      .with("must", () => palette.nila)
      .with("not", () => palette.soga)
      .with("idle", () => palette.paperDeep)
      .exhaustive();
    const row = { sides: SIDES[prop], glyph: badge(labels, "glyph", prop), name: badge(labels, "name", prop), face, glyphInk: idle ? palette.inkSoft : palette.paper, tagInk: palette.paper, ...tagOf(d, s) };
    return pickable(badgeSprite(row, style(idle ? palette.paperDeep : palette.paper, idle ? palette.inkSoft : palette.ink), rowH), { badge: prop });
  };

  const set = (b: BoardState) => {
    const key = JSON.stringify(b);
    if (key === held.key) return;
    held.key = key;
    forEach(held.sprites, (s) => {
      s.removeFromParent();
      disposeSprite(s);
    });
    const head = lineSprite(b.head, style(palette.soga, palette.paper), rowH);
    const notes = map(b.notes.slice(0, 1), (n) => lineSprite(n, style(palette.gold), rowH));
    const rows = map(PROPS, (p) => rowOf(p, b.demands[p], b.stamps[p] ?? "none"));
    forEach([head, ...notes], (s, i) => (s.position.y = slotY(i)));
    forEach(rows, (s, i) => (s.position.y = slotY(SLOTS - PROPS.length + i)));
    held.rows = fromPairs(map(PROPS, (p, i) => [p, rows[i]]));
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
