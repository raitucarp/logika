import type * as THREE from "three";
import { head, includes } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText } from "../engine";
import type { FlowDeps } from "./flow";
import { blockOf, closingAt, openingAt } from "./rules";
import { goodsName } from "./state";
import { blockText, fill, orderVars, pairMath, pathText } from "./text";
import { routeFor, sail, statusOf, type Arrival } from "./voyage";

interface SailingDeps extends FlowDeps {
  hud: () => void;
  toast: (text: string, tone: "good" | "bad" | "info") => void;
  penalize: (why: string, costly: boolean) => Promise<void>;
  win: () => Promise<void>;
  lose: (reason: string, wait?: number) => Promise<void>;
  above: (o: THREE.Object3D | THREE.Vector3, y: number) => THREE.Vector3;
}

/** Sailing a lane one day at a time, the monsoon, deliveries, reports, and the voyage's end. */
export function createSailing({ stage, tween, spec, labels, scene, state, refresh, alive, hud, toast, penalize, win, lose, above }: SailingDeps) {
  const { palette } = stage;

  /** The most useful word after a day at sea: a delivery, a cargo, a season change, or where we are. */
  const report = (arr: Arrival, circuit: boolean) => {
    const v = arr.v;
    const delivered = head(arr.delivered);
    const closing = head(closingAt(spec, v.day));
    const opening = head(openingAt(spec, v.day));
    const text = match({ delivered: delivered !== undefined, loaded: arr.loaded.length > 0, closing: !!closing, opening: !!opening, circuit })
      .with({ delivered: true }, () => fill(labels.delivered, { ...orderVars(labels, spec.orders[delivered ?? 0]), day: v.day }))
      .with({ loaded: true }, () => fill(labels.loaded, { goods: goodsName(labels, arr.loaded[0]), a: v.at }))
      .with({ closing: true }, () => fill(labels.seasonClosed, { p: pairMath(closing ?? ["", ""]), d: v.day }))
      .with({ opening: true }, () => fill(labels.seasonOpened, { p: pairMath(opening ?? ["", ""]), d: v.day }))
      .with({ circuit: true }, () => fill(labels.circuit, { a: v.at, p: pairMath([v.at, v.at]), day: v.day }))
      .otherwise(() => fill(labels.arrived, { a: v.at, day: v.day }));
    toast(text, delivered !== undefined || arr.loaded.length > 0 ? "good" : "info");
  };

  const effects = (arr: Arrival) => {
    const at = scene.anchorOf(arr.v.at);
    arr.loaded.forEach((g) => floatText(stage, above(at, 1.2), fill(labels.floatLoaded, { goods: goodsName(labels, g) }), palette.nila));
    arr.delivered.forEach((i) => {
      burst(stage, above(at, 0.9), palette.gold, 18);
      floatText(stage, above(at, 1.6), fill(labels.floatDelivered, { goods: goodsName(labels, spec.orders[i].goods) }), palette.sage);
    });
    if (arr.refilled) floatText(stage, above(at, 0.8), labels.floatWater, palette.water);
  };

  /** After every change on the voyage: won, lost, or play on. */
  const judge = async () => {
    const v = state.voyage;
    const st = statusOf(spec, v);
    await match(st)
      .with({ kind: "won" }, () => win())
      .with({ kind: "stuck" }, ({ order }) => lose(fill(labels.loseStuck, { ...orderVars(labels, spec.orders[order]), a: v.at })))
      .with({ kind: "late" }, () => lose(fill(labels.loseLate, { deadline: spec.deadline })))
      .with({ kind: "dry" }, () => lose(fill(labels.loseDry, { a: v.at })))
      .with({ kind: "play" }, async () => undefined)
      .exhaustive();
  };

  /** One day along the lane ⟨here, to⟩, if the chart and the season allow it. */
  const sailTo = async (to: string) => {
    if (state.busy || state.done) return;
    const v = state.voyage;
    const block = blockOf(spec, v.at, to, v.day);
    if (block) return penalize(blockText(labels, block, [v.at, to], spec), false);
    state.busy = true;
    refresh();
    await scene.ship.sailAlong(tween, scene.curveOf([v.at, to]), to === v.at ? 1.0 : 0.75);
    if (!alive()) return;
    const arr = sail(spec, v, to);
    state.voyage = arr.v;
    effects(arr);
    report(arr, to === v.at);
    state.busy = false;
    hud();
    refresh();
    await judge();
  };

  /** Report an order no route can fulfil; reporting a reachable one shows the route that still exists. */
  const reportOrder = async (i: number) => {
    const v = state.voyage;
    const o = spec.orders[i];
    if (state.phase !== "voyage" || !o || includes(v.done, i)) return;
    if (!o.unreachable) {
      const route = routeFor(spec, v, i) ?? [v.at];
      return penalize(fill(labels.reportWrong, { ...orderVars(labels, o), path: pathText(labels, route) }), true);
    }
    state.voyage = { ...v, done: [...v.done, i] };
    burst(stage, scene.orders.center(), palette.soga, 14);
    toast(fill(labels.reportRight, orderVars(labels, o)), "good");
    hud();
    refresh();
    await judge();
  };

  return { sailTo, report: reportOrder };
}
