import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeMarker } from "../engine";
import type { IsometricStage, Tweener } from "../engine";
import { createChutes } from "./chutes";
import { rowX, SITE_TURN, TEXT, tierOf } from "./layout";
import { makePanel } from "./panel";
import { makeBasket, makeBin, makeHouse, makeSack, type Piece } from "./pieces";
import { BASKET_LABEL_DELTA_Z, basketLabelY, HOUSE_DELTA_Z, sackLabelY } from "./plan-spacing";
import { type Plan } from "./plan-types";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import type { Labels, Round, BuildRound } from "./types";
import { addAll } from "@/lib/three-add";
import type { BasketParts, BinParts, HouseParts, PairSackWithBinResult, SceneHeld } from "./scene-types";

const otherwiseBaskets = () => [];
const pairBasketWithId = (basket: BasketParts): [string, BasketParts] => [basket.group.userData.basket, basket];
const setScale = ({ mound }: BasketParts) => mound.scale.set(1, 0.001, 1);

export function buildScene(stage: IsometricStage, plan: Plan, labels: Labels, tween: Tweener) {
  const { mill, panelAt, isStagger, sackSpacing, isOnBasket, basketSpacing, houseSpacing } = plan;
  const { palette, root } = stage;
  const { ui } = plan;
  const size = TEXT.item * ui;
  const { loft, rowZ } = mill;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(plan, palette);
  const panel = makePanel(palette, ui, plan.panel);
  panel.group.position.set(panelAt.x, panelAt.y, panelAt.z);
  const chutes = createChutes(palette);
  const ring = makeMarker(palette.ink, 0.55);
  ring.visible = false;
  const chosen = makeMarker(palette.gold, 0.6);
  chosen.visible = false;
  site.add(scenery.group, panel.group, chutes.group, ring, chosen);

  const held: SceneHeld = { layer: new THREE.Group(), bins: {}, baskets: {}, houses: [] };
  site.add(held.layer);

  /** Fresh bins, baskets or sealed houses for a round. */
  const setRound = (round: Round) => {
    dropObject(held.layer);
    const layer = new THREE.Group();
    const createSackBin = (sack: string, index: number) => {
      const bin = makeBin(sack, palette, mill, sackLabelY(mill, ui, tierOf(index, isStagger)), size);
      bin.group.position.set(rowX(index, round.sacks.length, sackSpacing), 0, -rowZ);
      return bin;
    };
    const bins = map(round.sacks, createSackBin);
    const whenBuild = (buildRound: BuildRound) => {
      const createRoundBasket = (id: string, index: number) => {
        const tier = tierOf(index, isStagger);
        const basket = makeBasket(id, palette, basketLabelY(ui, tier, isOnBasket), BASKET_LABEL_DELTA_Z, size);
        basket.group.position.set(rowX(index, buildRound.baskets.length, basketSpacing), 0, rowZ);
        return basket;
      };
      return map(buildRound.baskets, createRoundBasket);
    };
    const baskets = match(round).with({ kind: "build" }, whenBuild).otherwise(otherwiseBaskets);
    const whenProbe = () => [makeHouse(0, labels.sealedSign, palette, size)];
    const whenCompare = () => [makeHouse(0, labels.millA, palette, size), makeHouse(1, labels.millB, palette, size)];
    const houses = match(round)
      .with({ kind: "probe" }, whenProbe)
      .with({ kind: "compare" }, whenCompare)
      .otherwise(otherwiseBaskets);
    const setPosition = ({ group }: HouseParts, index: number) =>
      group.position.set(houses.length > 1 ? (index ? 1 : -1) * houseSpacing : 0, 0, rowZ + HOUSE_DELTA_Z);
    houses.forEach(setPosition);
    addAll(layer, ...map(bins, "group"), ...map(baskets, "group"), ...map(houses, "group"));
    site.add(layer);
    const pairSackWithBin = (bin: BinParts, index: number): [string, PairSackWithBinResult] => [
      round.sacks[index],
      bin,
    ];
    Object.assign(held, {
      layer,
      bins: fromPairs(map(bins, pairSackWithBin)),
      baskets: fromPairs(map(baskets, pairBasketWithId)),
      houses,
    });
    chutes.set([]);
  };

  const pieces = (): Piece[] => [...Object.values(held.bins), ...Object.values(held.baskets), ...held.houses];

  /** Hover ring (on the floor under a piece) and the gold ring under the chosen bin. */
  const markAt = (at: THREE.Vector3 | null, scale = 1) => {
    ring.visible = !!at;
    if (at) ring.position.set(at.x, at.y + 0.03, at.z);
    ring.scale.setScalar(scale);
  };
  const choose = (sack: string | null) => {
    const bin = sack ? held.bins[sack] : undefined;
    chosen.visible = !!bin;
    if (bin) chosen.position.set(bin.group.position.x, loft + 0.03, bin.group.position.z);
  };

  /** A sack flies along the given points (site frame), then is dropped. */
  const fly = async (points: THREE.Vector3[], seconds: number) => {
    const sack = makeSack(palette);
    sack.position.copy(points[0]);
    site.add(sack);
    const legs = points.slice(1);
    const chainFlightLeg = (previous: Promise<void>, leg: THREE.Vector3) => {
      const flyNextLeg = () => tween.to(sack.position, { x: leg.x, y: leg.y, z: leg.z }, seconds / legs.length);
      return previous.then(flyNextLeg);
    };
    await legs.reduce(chainFlightLeg, Promise.resolve());
    dropObject(sack);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    scenery.tick(deltaSeconds, elapsed);
    const tickScenePiece = ({ tick }: Piece) => tick(deltaSeconds);
    pieces().forEach(tickScenePiece);
    chosen.rotation.z = elapsed * 0.8;
  };

  /** Empty every bakul (after a failed run, or for a new card). */
  const emptyBaskets = () => forEach(held.baskets, setScale);

  return { site, plan, palette, scenery, panel, chutes, held, setRound, markAt, choose, fly, emptyBaskets, tick };
}

export type Scene = ReturnType<typeof buildScene>;
