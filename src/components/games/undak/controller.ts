import { constant, includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { IsometricStage } from "../engine";
import type { Flow } from "./flow";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target } from "./state";
import { relationNote } from "./text";
import { kindDefinition, shownKind, slipNote } from "./slip-text";
import type { Labels, Specification } from "./types";
import { createStoneMoves } from "./stone-moves";

interface WhenStoneTappedInput {
  stone: string;
}

interface WhenWithTerraceInput {
  terrace: number;
}

interface WhenSlipTappedInput {
  slip: number;
}

interface WhenBasketTappedInput {
  basket: number;
}

/** Player actions on the punden: hold a stone, set it on a terrace, take it back, read slips, and hover notes. */
export function createController(
  stage: IsometricStage,
  specification: Specification,
  labels: Labels,
  state: SessionState,
  scene: Scene,
  flow: Flow,
  refresh: VoidFunction
) {
  const {
    needStrip,
    needClose,
    holdStuck,
    lift,
    listJoin,
    placeOk,
    placeTie,
    placeShare,
    full,
    pickFirst,
    needBuild,
    gongNote,
  } = labels;
  const { toast, synchronize, information, penalize, finishBuild, burn, carve } = flow;
  const idle = () => !state.isBusy && !state.isDone;
  const { deselect, tapStone, tapTerrace } = createStoneMoves({
    state,
    synchronize,
    toast,
    needStrip,
    needClose,
    information,
    specification,
    holdStuck,
    labels,
    lift,
    idle,
    listJoin,
    placeOk,
    placeTie,
    placeShare,
    full,
    penalize,
    scene,
    stage,
    finishBuild,
    pickFirst,
  });

  const slipTap = (index: number) => {
    const slip = information().slips[index];
    if (slip && state.phase === "strip") {
      burn(index);
      return;
    }
    if (slip) toast(slipNote(information(), labels, slip), "info");
  };

  const basketTap = (index: number) => {
    const whenCarved = () => toast(slipNote(information(), labels, information().basket[index]), "info");
    const whenClose = () => carve(index);
    const otherwiseBuildFirst = () => toast(needBuild, "info");
    return match({ phase: state.phase, isCarved: includes(state.added, index) })
      .with({ isCarved: true }, whenCarved)
      .with({ phase: "close" }, whenClose)
      .otherwise(otherwiseBuildFirst);
  };

  /** One click (or key) on whatever is under it. */
  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const whenStoneTapped = ({ stone }: WhenStoneTappedInput) => tapStone(stone);
    const whenWithTerrace = ({ terrace }: WhenWithTerraceInput) => tapTerrace(terrace);
    const whenSlipTapped = ({ slip }: WhenSlipTappedInput) => slipTap(slip);
    const whenBasketTapped = ({ basket }: WhenBasketTappedInput) => basketTap(basket);
    const whenGong = () => flow.gong();
    const whenElderTapped = () => toast(kindDefinition(labels, shownKind(information(), state.phase)), "info");
    match(target ?? {})
      .with({ stone: P.string }, whenStoneTapped)
      .with({ terrace: P.number }, whenWithTerrace)
      .with({ slip: P.number }, whenSlipTapped)
      .with({ basket: P.number }, whenBasketTapped)
      .with({ action: "gong" }, whenGong)
      .with({ elder: true }, whenElderTapped)
      .otherwise(deselect);
  };

  /** The long explanation of whatever the pointer reaches (slip, gong, elder, or a stone compared with the one in hand). */
  const noteFor = (target: Target): string | null => {
    const whenSlipHovered = ({ slip }: WhenSlipTappedInput) =>
      information().slips[slip] ? slipNote(information(), labels, information().slips[slip]) : null;
    const whenBasketHovered = ({ basket }: WhenBasketTappedInput) =>
      information().basket[basket] ? slipNote(information(), labels, information().basket[basket]) : null;
    const whenElderHovered = () => kindDefinition(labels, shownKind(information(), state.phase));
    const whenStoneHovered = ({ stone }: WhenStoneTappedInput) =>
      state.held && state.held !== stone ? relationNote(information(), labels, state.held, stone) : null;
    return match(target)
      .with({ slip: P.number }, whenSlipHovered)
      .with({ basket: P.number }, whenBasketHovered)
      .with({ action: "gong" }, constant(gongNote))
      .with({ elder: true }, whenElderHovered)
      .with({ stone: P.string }, whenStoneHovered)
      .otherwise(constant(null));
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    refresh();
    const note = target && !state.isBusy && !state.isDone ? noteFor(target) : null;
    if (note) toast(note, "info");
  };

  return { tap, tapStone, tapTerrace, hoverAt, deselect };
}

export type Controller = ReturnType<typeof createController>;
