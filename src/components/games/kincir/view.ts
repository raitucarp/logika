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
  const toneOf = (c: Chute): ChuteTone => (outOf(state.layout, c[0]).length > 1 ? "split" : c[0] === state.chosen ? "chosen" : "plain");

  const syncChutes = () => {
    const { bins, baskets } = scene.held;
    const items = map(state.layout, (c) => {
      const ends = chuteEnds(bins[c[0]]?.group.position.x ?? 0, baskets[c[1]]?.group.position.x ?? 0, scene.plan.mill);
      return { chute: c, ...ends, tone: toneOf(c) };
    });
    scene.chutes.set(items);
  };

  /** Sack tags show what came out of the sealed mill(s). */
  const syncTags = (r: Round) =>
    forEach(scene.held.bins, (bin, s) => {
      const text = sackText(r, labels, s, includes(state.tested, s));
      if (bin.tag.userData.text === text) return;
      retext(bin.tag, text, includes(state.tested, s) ? { ...bin.opts, background: scene.palette.gold } : bin.opts);
      bin.tag.userData.text = text;
    });

  /** Where the hover ring goes for a target (null: none). */
  const ringAt = (t: Target): THREE.Vector3 | null => {
    const { bins, baskets, houses } = scene.held;
    return match(t)
      .with({ sack: P.string }, ({ sack }) => bins[sack]?.group.position.clone().setY(scene.plan.mill.loft) ?? null)
      .with({ basket: P.string }, ({ basket }) => baskets[basket]?.group.position.clone() ?? null)
      .with({ house: P.number }, ({ house }) => houses[house]?.group.position.clone() ?? null)
      .otherwise(() => null);
  };

  const syncHover = () => {
    const t = state.hover;
    const at = t && !state.done ? ringAt(t) : null;
    scene.markAt(at, t?.house !== undefined ? 1.7 : 1);
    forEach(scene.held.bins, (b, s) => b.setHot(t?.sack === s || state.chosen === s));
    forEach(scene.held.baskets, (b, id) => b.setHot(t?.basket === id));
    scene.held.houses.forEach((h, i) => h.setHot(t?.house === i));
    scene.panel.highlight(t?.button ?? null);
  };

  const sync = () => {
    const r = round();
    syncChutes();
    syncTags(r);
    scene.choose(r.kind === "build" ? state.chosen : null);
    scene.panel.show(panelOf(r, labels));
    syncHover();
  };

  return { sync, syncHover };
}

export type View = ReturnType<typeof createView>;
