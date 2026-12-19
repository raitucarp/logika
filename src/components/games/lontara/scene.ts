import * as THREE from "three";
import { flatMap, fromPairs, map, times, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeCard, type Card } from "./card";
import { makeCord, type Cord } from "./cord";
import { makeDesk } from "./desk";
import { SIZE, type Plan } from "./plan";
import type { RoundInfo } from "./round";
import { buildScenery } from "./scenery";
import { makeSign, type Sign } from "./sign";
import { dropObject, label, scaleText } from "./sprites";
import type { Labels, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * Builds the scribe's house for one level: the scenery, Puang Sitti's desk
 * with its two chests, and per letter the rack of signs, the row of
 * spelling leaves, one f ribbon per sign, one g thread per spelling and the
 * "…" of rows that go on. `place` lays everything out by a plan (wide or
 * tall canvas, text scale); `setRound` rebuilds the rows.
 */

export const SITE_TURN = Math.PI / 4;
const PLUM = "#6b3a5a";

interface SceneLayer {
  plan: Plan | null;
  info: RoundInfo | null;
  scenery: ReturnType<typeof buildScenery> | null;
  rows: THREE.Group;
  signs: Map<string, Sign>;
  cards: Map<string, Card>;
  fCords: Map<string, Cord>;
  gCords: Map<string, Cord>;
  dots: THREE.Sprite[];
}

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const inks = [palette.soga, palette.nila, palette.sage, palette.gold, PLUM, palette.clay, palette.ink];
  const signInk = fromPairs(map(uniq(flatMap(spec.rounds, ({ signs }) => signs)), (id, index) => [id, inks[index % inks.length]]));
  const desk = makeDesk(labels, palette);
  const hover = makeMarker(palette.ink, 0.6);
  hover.visible = false;
  site.add(hover);
  const dotsOpts = { color: palette.ink, size: SIZE.dots };

  const layer: SceneLayer = {
    plan: null,
    info: null,
    scenery: null,
    rows: new THREE.Group(),
    signs: new Map<string, Sign>(),
    cards: new Map<string, Card>(),
    fCords: new Map<string, Cord>(),
    gCords: new Map<string, Cord>(),
    dots: [],
  };
  site.add(layer.rows);

  const signPos = (id: string) => layer.signs.get(id)?.group.position ?? null;
  const cardPos = (id: string) => layer.cards.get(id)?.group.position ?? null;

  /** Puts the rows of the letter where the plan wants them. */
  const placeRows = () => {
    const { plan, info } = layer;
    if (!plan || !info) return;
    const { signs, spellings } = info.spec;
    signs.forEach((id, index) => {
      layer.signs.get(id)?.group.position.copy(plan.sign(index, signs.length));
      layer.signs.get(id)?.tag?.position.set(0, plan.nameY(index), 0);
    });
    spellings.forEach((id, index) => {
      const c = layer.cards.get(id);
      c?.group.position.copy(plan.card(index, spellings.length));
      c?.spell.position.set(0, plan.spellY, 0);
      c?.placeChip(new THREE.Vector3(0, 0.05, plan.entryDz(index)), plan.k);
    });
    const ends = info.spec.endless;
    const [a, b, c2, d] = layer.dots;
    const lastSign = plan.sign(signs.length - 1, signs.length);
    const lastCard = plan.card(spellings.length - 1, spellings.length);
    a?.position.copy(lastSign).add(new THREE.Vector3(plan.dotsDx, 0.6, 0));
    b?.position.copy(lastCard).add(new THREE.Vector3(plan.dotsDx, 0.25, 0));
    if (ends === "both") {
      c2?.position.copy(plan.sign(0, signs.length)).add(new THREE.Vector3(-plan.dotsDx, 0.6, 0));
      d?.position.copy(plan.card(0, spellings.length)).add(new THREE.Vector3(-plan.dotsDx, 0.25, 0));
    }
    scaleText(layer.rows, plan.k);
    layer.signs.forEach(({ tile }) => tile.scale.set(plan.glyph, plan.glyph, 1));
  };

  const setRound = (info: RoundInfo) => {
    const { spec, name, glyph } = info;
    layer.fCords.forEach(({ drop }) => drop());
    layer.gCords.forEach(({ drop }) => drop());
    dropObject(layer.rows);
    const rows = new THREE.Group();
    const signs = map(spec.signs, (id) => makeSign(id, name(id), glyph(id), signInk[id] ?? palette.soga, palette));
    const cards = map(spec.spellings, (id) => makeCard(id, name(id), palette.nila, palette));
    const nDots = match(spec)
      .when(() => spec.endless === "both", () => 4)
      .when(() => spec.endless, () => 2)
      .otherwise(() => 0);
    const dots = times(nDots, () => label(labels.dotsSign, dotsOpts));
    addAll(rows, ...map(signs, "group"), ...map(cards, "group"), ...dots);
    site.add(rows);
    Object.assign(layer, {
      info,
      rows,
      dots,
      signs: new Map(map(signs, (sign) => [sign.id, sign])),
      cards: new Map(map(cards, (card) => [card.id, card])),
      fCords: new Map(map(signs, ({ id }) => [id, makeCord(rows, "f")])),
      gCords: new Map(map(cards, ({ id }) => [id, makeCord(rows, "g")])),
    });
    placeRows();
  };

  const place = (plan: Plan) => {
    layer.plan = plan;
    if (layer.scenery) dropObject(layer.scenery.group);
    layer.scenery = buildScenery(plan.scenery, palette);
    site.add(layer.scenery.group);
    desk.place(plan, site);
    placeRows();
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    desk.tick(deltaSeconds, elapsed);
  };

  return { site, desk, hover, layer, signInk, signPos, cardPos, setRound, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
