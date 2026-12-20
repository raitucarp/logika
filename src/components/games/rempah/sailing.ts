import { constant, head, includes } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText } from "../engine";
import { blockOf, closingAt, openingAt } from "./rules";
import { goodsName } from "./state";
import { blockText, fill, orderVariables, pairMath, pathText } from "./text";
import { routeFor, sail, statusOf, type Arrival } from "./voyage";
import type { Goods, SailingDependencies, WhenStuckInput } from "./sailing-types";

/** Sailing a lane one day at a time, the monsoon, deliveries, reports, and the voyage's end. */
export function createSailing({
  stage,
  tween,
  specification,
  labels,
  scene,
  state,
  refresh,
  alive,
  hud,
  toast,
  penalize,
  win,
  lose,
  above,
}: SailingDependencies) {
  const { palette } = stage;

  /** The most useful word after a day at sea: a delivery, a cargo, a season change, or where we are. */
  const report = (items: Arrival, isCircuit: boolean) => {
    const { loaded } = items;
    const voyage = items.voyage;
    const delivered = head(items.delivered);
    const closing = head(closingAt(specification, voyage.day));
    const opening = head(openingAt(specification, voyage.day));
    const whenDelivered = () =>
      fill(labels.delivered, { ...orderVariables(labels, specification.orders[delivered ?? 0]), day: voyage.day });
    const whenLoaded = () => fill(labels.loaded, { goods: goodsName(labels, loaded[0]), a: voyage.at });
    const whenClosing = () => fill(labels.seasonClosed, { p: pairMath(closing ?? ["", ""]), d: voyage.day });
    const whenOpening = () => fill(labels.seasonOpened, { p: pairMath(opening ?? ["", ""]), d: voyage.day });
    const whenCircuit = () =>
      fill(labels.circuit, { a: voyage.at, p: pairMath([voyage.at, voyage.at]), day: voyage.day });
    const otherwiseText = () => fill(labels.arrived, { a: voyage.at, day: voyage.day });
    const text = match({
      isDelivered: delivered !== undefined,
      isLoaded: loaded.length > 0,
      isClosing: !!closing,
      isOpening: !!opening,
      isCircuit,
    })
      .with({ isDelivered: true }, whenDelivered)
      .with({ isLoaded: true }, whenLoaded)
      .with({ isClosing: true }, whenClosing)
      .with({ isOpening: true }, whenOpening)
      .with({ isCircuit: true }, whenCircuit)
      .otherwise(otherwiseText);
    toast(text, delivered !== undefined || loaded.length > 0 ? "good" : "info");
  };

  const effects = (items: Arrival) => {
    const { loaded, delivered, isRefilled } = items;
    const at = scene.anchorOf(items.voyage.at);
    const floatTextForEffects = (goods: Goods) =>
      floatText(stage, above(at, 1.2), fill(labels.floatLoaded, { goods: goodsName(labels, goods) }), palette.nila);
    loaded.forEach(floatTextForEffects);
    const celebrateDelivery = (index: number) => {
      burst(stage, above(at, 0.9), palette.gold, 18);
      floatText(
        stage,
        above(at, 1.6),
        fill(labels.floatDelivered, { goods: goodsName(labels, specification.orders[index].goods) }),
        palette.sage
      );
    };
    delivered.forEach(celebrateDelivery);
    if (isRefilled) floatText(stage, above(at, 0.8), labels.floatWater, palette.water);
  };

  /** After every change on the voyage: won, lost, or play on. */
  const judge = async () => {
    const { voyage } = state;
    const status = statusOf(specification, voyage);
    const whenWon = () => win();
    const whenStuck = ({ order }: WhenStuckInput) =>
      lose(fill(labels.loseStuck, { ...orderVariables(labels, specification.orders[order]), a: voyage.at }));
    const whenLate = () => lose(fill(labels.loseLate, { deadline: specification.deadline }));
    const whenDry = () => lose(fill(labels.loseDry, { a: voyage.at }));
    await match(status)
      .with({ kind: "won" }, whenWon)
      .with({ kind: "stuck" }, whenStuck)
      .with({ kind: "late" }, whenLate)
      .with({ kind: "dry" }, whenDry)
      .with({ kind: "play" }, constant(undefined))
      .exhaustive();
  };

  /** One day along the lane ⟨here, to⟩, if the chart and the season allow it. */
  const sailTo = async (to: string) => {
    if (state.isBusy || state.isDone) return;
    const { voyage } = state;
    const block = blockOf(specification, voyage.at, to, voyage.day);
    if (block) return penalize(blockText(labels, block, [voyage.at, to], specification), false);
    state.isBusy = true;
    refresh();
    await scene.ship.sailAlong(tween, scene.curveOf([voyage.at, to]), to === voyage.at ? 1.0 : 0.75);
    if (!alive()) return;
    const items = sail(specification, voyage, to);
    state.voyage = items.voyage;
    effects(items);
    report(items, to === voyage.at);
    state.isBusy = false;
    hud();
    refresh();
    await judge();
  };

  /** Report an order no route can fulfil; reporting a reachable one shows the route that still exists. */
  const reportOrder = async (index: number) => {
    const { voyage } = state;
    const order = specification.orders[index];
    if (state.phase !== "voyage" || !order || includes(voyage.done, index)) return;
    if (!order.unreachable) {
      const route = routeFor(specification, voyage, index) ?? [voyage.at];
      return penalize(
        fill(labels.reportWrong, { ...orderVariables(labels, order), path: pathText(labels, route) }),
        true
      );
    }
    state.voyage = { ...voyage, done: [...voyage.done, index] };
    burst(stage, scene.orders.center(), palette.soga, 14);
    toast(fill(labels.reportRight, orderVariables(labels, order)), "good");
    hud();
    refresh();
    await judge();
  };

  return { sailTo, report: reportOrder };
}
