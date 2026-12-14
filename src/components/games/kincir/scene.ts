import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeMarker } from "../engine";
import type { IsoStage, Tweener } from "../engine";
import { createChutes } from "./chutes";
import { rowX, SITE_TURN, TEXT, tierOf } from "./layout";
import { makePanel } from "./panel";
import { makeBasket, makeBin, makeHouse, makeSack, type Piece } from "./pieces";
import { BASKET_LABEL_DZ, basketLabelY, HOUSE_DZ, sackLabelY, type Plan } from "./plan";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import type { Labels, Round } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * Builds the mill of one level (turned so the river runs behind it): the
 * scenery, the order board, and per round the bins on the loft, the bakul
 * row (build cards) or the sealed mill houses (probe and compare cards),
 * and the chutes. Pieces stand where the plan puts them.
 */

type Bin = ReturnType<typeof makeBin>;
type Basket = ReturnType<typeof makeBasket>;
type House = ReturnType<typeof makeHouse>;

export function buildScene(stage: IsoStage, plan: Plan, labels: Labels, tween: Tweener) {
  const { palette, root } = stage;
  const ui = plan.ui;
  const size = TEXT.item * ui;
  const { loft, rowZ } = plan.mill;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(plan, palette);
  const panel = makePanel(palette, ui, plan.panel);
  panel.group.position.set(plan.panelAt.x, plan.panelAt.y, plan.panelAt.z);
  const chutes = createChutes(palette);
  const ring = makeMarker(palette.ink, 0.55);
  ring.visible = false;
  const chosen = makeMarker(palette.gold, 0.6);
  chosen.visible = false;
  site.add(scenery.group, panel.group, chutes.group, ring, chosen);

  const held = { layer: new THREE.Group(), bins: {} as Record<string, Bin>, baskets: {} as Record<string, Basket>, houses: [] as House[] };
  site.add(held.layer);

  /** Fresh bins, baskets or sealed houses for a round. */
  const setRound = (r: Round) => {
    dropObject(held.layer);
    const layer = new THREE.Group();
    const bins = map(r.sacks, (s, i) => {
      const bin = makeBin(s, palette, plan.mill, sackLabelY(plan.mill, ui, tierOf(i, plan.stagger)), size);
      bin.group.position.set(rowX(i, r.sacks.length, plan.dxSack), 0, -rowZ);
      return bin;
    });
    const baskets = match(r)
      .with({ kind: "build" }, (b) =>
        map(b.baskets, (id, i) => {
          const tier = tierOf(i, plan.stagger);
          const basket = makeBasket(id, palette, basketLabelY(ui, tier, plan.onBasket), BASKET_LABEL_DZ, size);
          basket.group.position.set(rowX(i, b.baskets.length, plan.dxBasket), 0, rowZ);
          return basket;
        })
      )
      .otherwise(() => []);
    const houses = match(r)
      .with({ kind: "probe" }, () => [makeHouse(0, labels.sealedSign, palette, size)])
      .with({ kind: "compare" }, () => [makeHouse(0, labels.millA, palette, size), makeHouse(1, labels.millB, palette, size)])
      .otherwise(() => []);
    houses.forEach((h, i) => h.group.position.set(houses.length > 1 ? (i ? 1 : -1) * plan.houseDx : 0, 0, rowZ + HOUSE_DZ));
    addAll(layer, ...map(bins, "group"), ...map(baskets, "group"), ...map(houses, "group"));
    site.add(layer);
    Object.assign(held, {
      layer,
      bins: fromPairs(map(bins, (b, i) => [r.sacks[i], b])),
      baskets: fromPairs(map(baskets, (b) => [b.group.userData.basket as string, b])),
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
    await legs.reduce((prev: Promise<void>, p) => prev.then(() => tween.to(sack.position, { x: p.x, y: p.y, z: p.z }, seconds / legs.length)), Promise.resolve());
    dropObject(sack);
  };

  const tick = (dt: number, elapsed: number) => {
    scenery.tick(dt, elapsed);
    pieces().forEach((p) => p.tick(dt));
    chosen.rotation.z = elapsed * 0.8;
  };

  /** Empty every bakul (after a failed run, or for a new card). */
  const emptyBaskets = () => forEach(held.baskets, (b) => b.mound.scale.set(1, 0.001, 1));

  return { site, plan, palette, scenery, panel, chutes, held, setRound, markAt, choose, fly, emptyBaskets, tick };
}

export type Scene = ReturnType<typeof buildScene>;
