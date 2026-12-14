import * as THREE from "three";
import { filter, includes, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import type { Flow } from "./flow";
import { optionRight, sameMills } from "./rules";
import { fill, probeValue } from "./text";
import { compareText, optionText } from "./verdict";
import type { ProbeRound } from "./types";

/**
 * Sealed mills: send a test sack in (it rides the chute into the closed
 * house and its value pops out of the spout), then pick the option card the
 * mill follows, or say whether two differently geared mills are the same
 * function. Testing a sack twice costs nothing; each new sack is one test.
 */
export function createProbe(f: Flow) {
  const { labels, scene, state, toast, changed, stage } = f;

  /** The values each house gives a sack. */
  const outputs = (s: string): string[] =>
    match(f.round())
      .with({ kind: "probe" }, (r) => [probeValue(r, s)])
      .with({ kind: "compare" }, (r) => [r.a[s] ?? "", r.b[s] ?? ""])
      .otherwise(() => []);

  const resultText = (s: string) =>
    match(f.round())
      .with({ kind: "compare" }, (r) => fill(r.a[s] === r.b[s] ? labels.testSame : labels.testDiffer, { x: s, a: r.a[s] ?? "", b: r.b[s] ?? "" }))
      .otherwise(() => fill(labels.testProbe, { x: s, v: outputs(s)[0] ?? "" }));

  const test = async (s: string) => {
    const r = f.round();
    if (!f.idle() || r.kind === "build" || !includes(r.sacks, s)) return;
    const bin = scene.held.bins[s];
    bin?.bump();
    if (includes(state.tested, s)) return toast(fill(labels.testedAgain, { result: resultText(s) }), "info");
    Object.assign(state, { busy: true, steps: state.steps + 1 });
    changed();
    const from = bin?.group.position.clone().setY(scene.plan.mill.loft + 0.5) ?? new THREE.Vector3();
    await Promise.all(
      map(scene.held.houses, (h) => {
        const p = h.group.position;
        return scene.fly([from, new THREE.Vector3(from.x * 0.5 + p.x * 0.5, 2.4, 0), p.clone().setY(1.5)], 0.9);
      })
    );
    if (!f.alive()) return;
    const values = outputs(s);
    scene.held.houses.forEach((h, i) => {
      h.bump();
      floatText(stage, h.group.localToWorld(h.spout.clone()), values[i] ?? "", stage.palette.ink);
    });
    Object.assign(state, { busy: false, tested: [...state.tested, s] });
    toast(resultText(s), "info");
    changed();
  };

  /** Other option cards that say the same thing as the right one, in other words. */
  const twins = (r: ProbeRound, i: number) => filter(r.options, (o, j) => j !== i && optionRight(r, j));

  const answer = (i: number) => {
    const r = f.round();
    if (!f.idle() || r.kind !== "probe" || !r.options[i]) return;
    if (!optionRight(r, i)) return f.penalize(optionText(labels, r, i, state.tested));
    const same = twins(r, i);
    const twin = same.length ? ` ${fill(labels.twinNote, { list: join(map(same, "text"), labels.listJoin) })}` : "";
    f.finishRound(`${r.done}${twin}`);
  };

  const verdict = (saySame: boolean) => {
    const r = f.round();
    if (!f.idle() || r.kind !== "compare") return;
    if (saySame === sameMills(r)) return f.finishRound(r.done);
    f.penalize(compareText(labels, r, saySame));
  };

  return { test, answer, verdict };
}

export type Probe = ReturnType<typeof createProbe>;
