import * as THREE from "three";
import { constant, flatMap, fromPairs, map, times, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { makeCard, type Card } from "./card";
import { makeCord, type Cord } from "./cord";
import { makeDesk } from "./desk";
import { type Plan } from "./plan";
import { SIZE } from "./plan-sizes";
import type { RoundInformation } from "./round";
import { buildScenery } from "./scenery";
import { makeSign, type Sign } from "./sign";
import { dropObject, label, scaleText } from "./sprites";
import type { Labels, Specification, RoundSpecification } from "./types";
import { addAll } from "@/lib/three-add";
import type { PairCardWithIdResult, PairSignWithCordResult, PairSignWithIdResult, SceneLayer } from "./scene-types";

/**
 * Builds the scribe's house for one level: the scenery, Puang Sitti's desk
 * with its two chests, and per letter the rack of signs, the row of
 * spelling leaves, one f ribbon per sign, one g thread per spelling and the
 * "…" of rows that go on. `place` lays everything out by a plan (wide or
 * tall canvas, text scale); `setRound` rebuilds the rows.
 */

export const SITE_TURN = Math.PI / 4;
const PLUM = "#6b3a5a";

const readSigns = ({ signs }: RoundSpecification) => signs;
const dropSpellingCord = ({ drop }: Cord) => drop();
const pairSignWithId = (sign: Sign): [string, PairSignWithIdResult] => [sign.id, sign];
const pairCardWithId = (card: Card): [string, PairCardWithIdResult] => [card.id, card];

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const inks = [palette.soga, palette.nila, palette.sage, palette.gold, PLUM, palette.clay, palette.ink];
  const pairSignWithInk = (id: string, index: number): [string, string] => [id, inks[index % inks.length]];
  const signInk = fromPairs(map(uniq(flatMap(specification.rounds, readSigns)), pairSignWithInk));
  const desk = makeDesk(labels, palette);
  const hover = makeMarker(palette.ink, 0.6);
  hover.visible = false;
  site.add(hover);
  const dotsOptions = { color: palette.ink, size: SIZE.dots };

  const layer: SceneLayer = {
    plan: null,
    information: null,
    scenery: null,
    rows: new THREE.Group(),
    signs: new Map<string, Sign>(),
    cards: new Map<string, Card>(),
    spellingCords: new Map<string, Cord>(),
    dictionaryCords: new Map<string, Cord>(),
    dots: [],
  };
  site.add(layer.rows);

  const signPosition = (id: string) => layer.signs.get(id)?.group.position ?? null;
  const cardPosition = (id: string) => layer.cards.get(id)?.group.position ?? null;

  /** Puts the rows of the letter where the plan wants them. */
  const placeRows = () => {
    const { plan, information } = layer;
    if (!plan || !information) return;
    const { signs, spellings } = information.specification;
    const placeSign = (id: string, index: number) => {
      layer.signs.get(id)?.group.position.copy(plan.sign(index, signs.length));
      layer.signs.get(id)?.tag?.position.set(0, plan.nameY(index), 0);
    };
    signs.forEach(placeSign);
    const placeSpellingCard = (id: string, index: number) => {
      const card = layer.cards.get(id);
      card?.group.position.copy(plan.card(index, spellings.length));
      card?.spell.position.set(0, plan.spellY, 0);
      card?.placeChip(new THREE.Vector3(0, 0.05, plan.entryDeltaZ(index)), plan.textScale);
    };
    spellings.forEach(placeSpellingCard);
    const ends = information.specification.endless;
    const [firstSprite, secondSprite, thirdSprite, fourthSprite] = layer.dots;
    const lastSign = plan.sign(signs.length - 1, signs.length);
    const lastCard = plan.card(spellings.length - 1, spellings.length);
    firstSprite?.position.copy(lastSign).add(new THREE.Vector3(plan.dotsDeltaX, 0.6, 0));
    secondSprite?.position.copy(lastCard).add(new THREE.Vector3(plan.dotsDeltaX, 0.25, 0));
    if (ends === "both") {
      thirdSprite?.position.copy(plan.sign(0, signs.length)).add(new THREE.Vector3(-plan.dotsDeltaX, 0.6, 0));
      fourthSprite?.position.copy(plan.card(0, spellings.length)).add(new THREE.Vector3(-plan.dotsDeltaX, 0.25, 0));
    }
    scaleText(layer.rows, plan.textScale);
    const setScale = ({ tile }: Sign) => tile.scale.set(plan.glyph, plan.glyph, 1);
    layer.signs.forEach(setScale);
  };

  const setRound = (information: RoundInformation) => {
    const { specification, name, glyph } = information;
    layer.spellingCords.forEach(dropSpellingCord);
    layer.dictionaryCords.forEach(dropSpellingCord);
    dropObject(layer.rows);
    const rows = new THREE.Group();
    const createSign = (id: string) => makeSign(id, name(id), glyph(id), signInk[id] ?? palette.soga, palette);
    const signs = map(specification.signs, createSign);
    const createCard = (id: string) => makeCard(id, name(id), palette.nila, palette);
    const cards = map(specification.spellings, createCard);
    const dotCount = match(specification)
      .when(constant(specification.endless === "both"), constant(4))
      .when(constant(specification.endless), constant(2))
      .otherwise(constant(0));
    const createDot = () => label(labels.dotsSign, dotsOptions);
    const dots = times(dotCount, createDot);
    addAll(rows, ...map(signs, "group"), ...map(cards, "group"), ...dots);
    site.add(rows);
    const pairSignWithCord = ({ id }: Sign): [string, PairSignWithCordResult] => [id, makeCord(rows, "f")];
    const pairCardWithCord = ({ id }: Card): [string, PairSignWithCordResult] => [id, makeCord(rows, "g")];
    Object.assign(layer, {
      information,
      rows,
      dots,
      signs: new Map(map(signs, pairSignWithId)),
      cards: new Map(map(cards, pairCardWithId)),
      spellingCords: new Map(map(signs, pairSignWithCord)),
      dictionaryCords: new Map(map(cards, pairCardWithCord)),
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

  return { site, desk, hover, layer, signInk, signPosition, cardPosition, setRound, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
