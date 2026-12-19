import * as THREE from "three";
import { forEach, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { chuteEnds, type ChuteTone } from "./chutes";
import { outOf, type Chute } from "./rules";
import type { Scene } from "./scene";
import { retext } from "./sprites";
import type { SessionState, Target } from "./state";
import { panelOf, sackText } from "./text";
import type { Labels, Round } from "./types";

/**
 * Keeps the mill in step with the session state: the chutes (gold for the
 * chosen sack, soga red for a sack with two chutes), the gold ring under
 * the chosen bin, the sack tags after a test, the order board, and the
 * hover ring and lift.
 */
export function createView(scene: Scene, labels: Labels, state: SessionState, round: () => Round) {
  const { held, plan, chutes, palette, markAt, panel, choose } = scene;
  const toneOf = (chute: Chute): ChuteTone => match(state)
    .when(() => outOf(state.layout, chute[0]).length > 1, () => "split" as const)
    .when(() => chute[0] === state.chosen, () => "chosen" as const)
    .otherwise(() => "plain" as const);

  const syncChutes = () => {
    const { bins, baskets } = held;
    const items = map(state.layout, (chute) => {
      const ends = chuteEnds(bins[chute[0]]?.group.position.x ?? 0, baskets[chute[1]]?.group.position.x ?? 0, plan.mill);
      return { chute, ...ends, tone: toneOf(chute) };
    });
    chutes.set(items);
  };

  /** Sack tags show what came out of the sealed mill(s). */
  const syncTags = (round: Round) =>
    forEach(held.bins, ({ tag, opts }, s) => {
      const text = sackText(round, labels, s, includes(state.tested, s));
      if (tag.userData.text === text) return;
      retext(tag, text, includes(state.tested, s) ? { ...opts, background: palette.gold } : opts);
      tag.userData.text = text;
    });

  /** Where the hover ring goes for a target (null: none). */
  const ringAt = (target: Target): THREE.Vector3 | null => {
    const { bins, baskets, houses } = held;
    return match(target)
      .with({ sack: P.string }, ({ sack }) => bins[sack]?.group.position.clone().setY(plan.mill.loft) ?? null)
      .with({ basket: P.string }, ({ basket }) => baskets[basket]?.group.position.clone() ?? null)
      .with({ house: P.number }, ({ house }) => houses[house]?.group.position.clone() ?? null)
      .otherwise(() => null);
  };

  const syncHover = () => {
    const { hover } = state;
    const at = hover && !state.isDone ? ringAt(hover) : null;
    markAt(at, hover?.house !== undefined ? 1.7 : 1);
    forEach(held.bins, ({ setHot }, s) => setHot(hover?.sack === s || state.chosen === s));
    forEach(held.baskets, ({ setHot }, id) => setHot(hover?.basket === id));
    held.houses.forEach(({ setHot }, index) => setHot(hover?.house === index));
    panel.highlight(hover?.button ?? null);
  };

  const sync = () => {
    const currentRound = round();
    syncChutes();
    syncTags(currentRound);
    choose(currentRound.kind === "build" ? state.chosen : null);
    panel.show(panelOf(currentRound, labels));
    syncHover();
  };

  return { sync, syncHover };
}

export type View = ReturnType<typeof createView>;
