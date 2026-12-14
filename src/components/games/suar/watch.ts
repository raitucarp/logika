import * as THREE from "three";
import { filter, find, findIndex, keys, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import { burst, floatText } from "../engine";
import type { Flow } from "./flow";
import { judge, wanted, type Verdict } from "./rules";
import { current, type Boat, type Outcome } from "./state";
import { fill, listOf, pairText } from "./text";
import type { Pair } from "./types";

/**
 * The lamp's answers. The boat being answered (chosen, or the one waiting
 * longest) gets a reply, a signal (Koh Ahong's reverse question), or
 * darkness; the agreed book decides whether that was right, and the boat
 * leaves accordingly. A lit right answer is written in the log: a pair of
 * the graph of f.
 */
export function createWatch(f: Flow) {
  const { labels, scene, state, truth, spec } = f;
  const { palette } = f.stage;
  const pointOf = (b: Boat, y: number) => scene.site.localToWorld(new THREE.Vector3(scene.laneX(b.lane), y, 0));

  const select = (id: number) => {
    if (!f.idle()) return;
    const b = find(state.boats, { id });
    if (!b || b.phase === "leaving") return;
    if (b.phase === "sailing") return f.toast(fill(labels.notArrived, { x: b.spec.signal }), "info");
    state.selected = id;
    f.toast(fill(labels.selected, { x: b.spec.signal }), "info");
    f.changed();
  };

  /** The next waiting boat (by channel), for Tab and the arrow keys. */
  const cycle = (step: number) => {
    const waiting = sortBy(filter(state.boats, { phase: "waiting" }), "lane");
    if (!waiting.length) return;
    const at = findIndex(waiting, { id: current(state)?.id });
    select(waiting[(at + step + waiting.length) % waiting.length].id);
  };

  /** Why g(y) has no value: no signal is answered y, or several are. */
  const whyNoG = (y: string) => {
    const from = filter(keys(truth), (x) => truth[x] === y);
    return from.length ? fill(labels.whyManySources, { y, list: listOf(labels, from) }) : fill(labels.whyNoSource, { y });
  };

  const message = (b: Boat, v: Verdict, want: string | null, got: string | null) => {
    const s = b.spec.signal;
    const why = spec.why?.[s] ?? "";
    const vars = { x: s, y: s, want: want ?? "", got: got ?? "", why: b.spec.reverse ? whyNoG(s) : why };
    return match([v, !!b.spec.reverse, got !== null] as const)
      .with(["right", false, true], () => fill(labels.rightReply, { ...vars, y: got ?? "" }))
      .with(["right", false, false], () => fill(labels.rightDark, vars))
      .with(["right", true, true], () => fill(labels.rightReverse, { ...vars, x: got ?? "" }))
      .with(["right", true, false], () => fill(labels.rightReverseDark, vars))
      .with(["wrong", false, P._], () => fill(labels.wrongReply, vars))
      .with(["invented", false, P._], () => fill(labels.wrongInvented, vars))
      .with(["dark", false, P._], () => fill(labels.wrongDark, vars))
      .with(["wrong", true, P._], () => fill(labels.wrongReverse, vars))
      .with(["invented", true, P._], () => fill(labels.wrongReverseInvented, vars))
      .with(["dark", true, P._], () => fill(labels.wrongReverseDark, vars))
      .exhaustive()
      .trim();
  };

  /** Sends a boat away with its outcome (and the lamp's beam at its channel). */
  const release = (b: Boat, outcome: Outcome, given: string | null) => {
    Object.assign(b, { phase: "leaving", t: 0, outcome, given });
    state.flash = { lane: b.lane, lit: given !== null, at: state.clock };
    if (state.selected === b.id) state.selected = null;
  };

  /** The lamp answers the current boat with `got` (a value of the dial, or null: keep dark). */
  const answer = (got: string | null) => {
    if (!f.idle() || state.phase !== "watch") return;
    const b = current(state);
    if (!b) return f.toast(labels.noBoat, "info");
    const want = wanted(truth, b.spec.signal, b.spec.reverse);
    const v = judge(want, got);
    const outcome = match(v)
      .with("right", (): Outcome => (got === null ? "anchor" : "safe"))
      .with("dark", (): Outcome => "back")
      .otherwise((): Outcome => "aground");
    release(b, outcome, got);
    const text = message(b, v, want, got);
    if (v !== "right") return f.mistake(text, pointOf(b, 1.4), outcome === "aground");
    const pair: Pair | null = got === null ? null : b.spec.reverse ? [got, b.spec.signal] : [b.spec.signal, got];
    if (pair) state.lit = [...filter(state.lit, (p) => p[0] !== pair[0] || p[1] !== pair[1]), pair];
    burst(f.stage, pointOf(b, 0.8), pair ? palette.gold : palette.paper, pair ? 26 : 12);
    floatText(f.stage, pointOf(b, 1.5), pair ? pairText(labels, pair) : labels.floatDark, pair ? palette.gold : palette.paper);
    f.toast(text, "good");
    f.changed();
  };

  /** Storm: a boat left waiting too long is driven onto the rocks. */
  const drift = (b: Boat) => {
    release(b, "aground", null);
    f.mistake(fill(labels.driftAground, { x: b.spec.signal }), pointOf(b, 1.4), true);
  };

  return { select, cycle, answer, drift };
}

export type Watch = ReturnType<typeof createWatch>;
