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
export function createWatch(flow: Flow) {
  const { labels, scene, state, truth, spec, stage, idle, toast, changed, mistake } = flow;
  const { palette } = stage;
  const pointOf = ({ lane }: Boat, y: number) => scene.site.localToWorld(new THREE.Vector3(scene.laneX(lane), y, 0));

  const select = (id: number) => {
    if (!idle()) return;
    const boat = find(state.boats, { id });
    if (!boat || boat.phase === "leaving") return;
    if (boat.phase === "sailing") return toast(fill(labels.notArrived, { x: boat.spec.signal }), "info");
    state.selected = id;
    toast(fill(labels.selected, { x: boat.spec.signal }), "info");
    changed();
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
    const from = filter(keys(truth), (key) => truth[key] === y);
    return from.length ? fill(labels.whyManySources, { y, list: listOf(labels, from) }) : fill(labels.whyNoSource, { y });
  };

  const message = (boat: Boat, verdict: Verdict, want: string | null, got: string | null) => {
    const { signal } = boat.spec;
    const why = spec.why?.[signal] ?? "";
    const vars = { x: signal, y: signal, want: want ?? "", got: got ?? "", why: boat.spec.reverse ? whyNoG(signal) : why };
    return match([verdict, !!boat.spec.reverse, got !== null] as const)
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
  const release = (boat: Boat, outcome: Outcome, given: string | null) => {
    const { lane, id } = boat;
    Object.assign(boat, { phase: "leaving", t: 0, outcome, given });
    state.flash = { lane, isLit: given !== null, at: state.clock };
    if (state.selected === id) state.selected = null;
  };

  /** The lamp answers the current boat with `got` (a value of the dial, or null: keep dark). */
  const answer = (got: string | null) => {
    if (!idle() || state.phase !== "watch") return;
    const boat = current(state);
    if (!boat) return toast(labels.noBoat, "info");
    const want = wanted(truth, boat.spec.signal, boat.spec.reverse);
    const verdict = judge(want, got);
    const outcome = match(verdict)
      .with("right", (): Outcome => (got === null ? "anchor" : "safe"))
      .with("dark", (): Outcome => "back")
      .otherwise((): Outcome => "aground");
    release(boat, outcome, got);
    const text = message(boat, verdict, want, got);
    if (verdict !== "right") return mistake(text, pointOf(boat, 1.4), outcome === "aground");
    const { reverse, signal } = boat.spec;
    const pairWith = (seen: string): Pair => (reverse ? [seen, signal] : [signal, seen]);
    const pair = got === null ? null : pairWith(got);
    if (pair) state.lit = [...filter(state.lit, (candidatePair) => candidatePair[0] !== pair[0] || candidatePair[1] !== pair[1]), pair];
    burst(stage, pointOf(boat, 0.8), pair ? palette.gold : palette.paper, pair ? 26 : 12);
    floatText(stage, pointOf(boat, 1.5), pair ? pairText(labels, pair) : labels.floatDark, pair ? palette.gold : palette.paper);
    toast(text, "good");
    changed();
  };

  /** Storm: a boat left waiting too long is driven onto the rocks. */
  const drift = (boat: Boat) => {
    release(boat, "aground", null);
    mistake(fill(labels.driftAground, { x: boat.spec.signal }), pointOf(boat, 1.4), true);
  };

  return { select, cycle, answer, drift };
}

export type Watch = ReturnType<typeof createWatch>;
