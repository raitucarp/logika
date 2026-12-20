import { includes, map, range, reject } from "lodash-es";
import { match } from "ts-pattern";
import type { SlipItem } from "./lontar";
import type { RoundInformation, Slip } from "./round";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { slipText } from "./slip-text";
import type { Labels } from "./types";

const whenLaw = () => "law" as const;

const whenBurned = () => "burned" as const;

const otherwiseStyle = () => "plain" as const;

export interface SlipViewContext {
  labels: Labels;
  scene: Scene;
}

export const createSlipView = ({ labels, scene }: SlipViewContext) => {
  /** Basket slips still waiting to be carved (close rounds). */
  const waiting = (round: RoundInformation, state: SessionState) => {
    const isInAdded = (index: number) => includes(state.added, index);
    return reject(range(round.basket.length), isInAdded);
  };

  const synchronizeSlips = (round: RoundInformation, state: SessionState) => {
    const { slips, specification } = round;
    const createLontarItem = (slip: Slip, index: number): SlipItem => {
      const isBurned = includes(state.burned, index);
      const text = slipText(round, labels, slip, state.phase);
      const style = match({ isLaw: slip.kind === "law", isBurned })
        .with({ isLaw: true }, whenLaw)
        .with({ isBurned: true }, whenBurned)
        .otherwise(otherwiseStyle);
      return { text: isBurned ? `✕ ${text}` : text, style, pick: { slip: index } };
    };
    const lontar = map(slips, createLontarItem);
    const createCarvedItem = (index: number): SlipItem => ({
      text: slipText(round, labels, round.basket[index], state.phase),
      style: "carved",
      pick: { basket: index },
    });
    const carved = map(state.added, createCarvedItem);
    scene.lontar.setSlips([...lontar, ...carved]);
    const isOpen = specification.ledger === "close" && (state.phase === "build" || state.phase === "close");
    const createWaitingItem = (index: number): SlipItem => ({
      text: slipText(round, labels, round.basket[index], state.phase),
      style: "plain",
      pick: { basket: index },
    });
    scene.basket.setSlips(isOpen ? map(waiting(round, state), createWaitingItem) : []);
  };

  return { waiting, synchronizeSlips };
};
