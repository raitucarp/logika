import * as THREE from "three";
import { constant, forEach, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { chuteEnds, type ChuteTone } from "./chutes";
import { outOf, type Chute } from "./chute-rules";
import type { Scene } from "./scene";
import { retext } from "./sprites";
import type { SessionState, Target } from "./state";
import { panelOf, sackText } from "./text";
import type { Labels, Round, ChuteSpecification } from "./types";
import type { makeBasket, makeBin, makeHouse } from "./pieces";

type Bin = ReturnType<typeof makeBin>;

interface WhenWithSackInput {
  sack: string;
}

interface WhenWithBasketInput {
  basket: string;
}

interface WhenWithHouseInput {
  house: number;
}

type Basket = ReturnType<typeof makeBasket>;

type House = ReturnType<typeof makeHouse>;

const whenLengthAboveOne = () => "split" as const;
const whenChosenSackChute = () => "chosen" as const;
const otherwisePlainChute = () => "plain" as const;

type RoundFunction = () => Round;

/**
 * Keeps the mill in step with the session state: the chutes (gold for the
 * chosen sack, soga red for a sack with two chutes), the gold ring under
 * the chosen bin, the sack tags after a test, the order board, and the
 * hover ring and lift.
 */
export function createView(scene: Scene, labels: Labels, state: SessionState, round: RoundFunction) {
  const { held, plan, chutes, palette, markAt, panel, choose } = scene;
  const toneOf = (chute: Chute): ChuteTone => {
    const isLengthAboveOne = () => outOf(state.layout, chute[0]).length > 1;
    const isChosenSackChute = () => chute[0] === state.chosen;
    return match(state)
      .when(isLengthAboveOne, whenLengthAboveOne)
      .when(isChosenSackChute, whenChosenSackChute)
      .otherwise(otherwisePlainChute);
  };

  const synchronizeChutes = () => {
    const { bins, baskets } = held;
    const createItem = (chute: ChuteSpecification) => {
      const ends = chuteEnds(
        bins[chute[0]]?.group.position.x ?? 0,
        baskets[chute[1]]?.group.position.x ?? 0,
        plan.mill
      );
      return { chute, ...ends, tone: toneOf(chute) };
    };
    const items = map(state.layout, createItem);
    chutes.set(items);
  };

  /** Sack tags show what came out of the sealed mill(s). */
  const synchronizeTags = (round: Round) => {
    const synchronizeSackTag = ({ tag, options }: Bin, sackName: string) => {
      const text = sackText(round, labels, sackName, includes(state.tested, sackName));
      if (tag.userData.text === text) return;
      retext(tag, text, includes(state.tested, sackName) ? { ...options, background: palette.gold } : options);
      tag.userData.text = text;
    };
    return forEach(held.bins, synchronizeSackTag);
  };

  /** Where the hover ring goes for a target (null: none). */
  const ringAt = (target: Target): THREE.Vector3 | null => {
    const { bins, baskets, houses } = held;
    const whenWithSack = ({ sack }: WhenWithSackInput) =>
      bins[sack]?.group.position.clone().setY(plan.mill.loft) ?? null;
    const whenWithBasket = ({ basket }: WhenWithBasketInput) => baskets[basket]?.group.position.clone() ?? null;
    const whenWithHouse = ({ house }: WhenWithHouseInput) => houses[house]?.group.position.clone() ?? null;
    return match(target)
      .with({ sack: P.string }, whenWithSack)
      .with({ basket: P.string }, whenWithBasket)
      .with({ house: P.number }, whenWithHouse)
      .otherwise(constant(null));
  };

  const synchronizeHover = () => {
    const { hover } = state;
    const at = hover && !state.isDone ? ringAt(hover) : null;
    markAt(at, hover?.house !== undefined ? 1.7 : 1);
    const setHotBin = ({ setHot }: Bin, sackName: string) =>
      setHot(hover?.sack === sackName || state.chosen === sackName);
    forEach(held.bins, setHotBin);
    const setHotBasket = ({ setHot }: Basket, id: string) => setHot(hover?.basket === id);
    forEach(held.baskets, setHotBasket);
    const setHotHouse = ({ setHot }: House, index: number) => setHot(hover?.house === index);
    held.houses.forEach(setHotHouse);
    panel.highlight(hover?.button ?? null);
  };

  const synchronize = () => {
    const currentRound = round();
    synchronizeChutes();
    synchronizeTags(currentRound);
    choose(currentRound.kind === "build" ? state.chosen : null);
    panel.show(panelOf(currentRound, labels));
    synchronizeHover();
  };

  return { synchronize, synchronizeHover };
}

export type View = ReturnType<typeof createView>;
