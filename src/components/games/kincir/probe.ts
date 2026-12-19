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
export function createProbe(flow: Flow) {
  const { labels, scene, state, toast, changed, stage, idle, penalize, finishRound, alive } = flow;

  /** The values each house gives a sack. */
  const outputs = (text: string): string[] =>
    match(flow.round())
      .with({ kind: "probe" }, (probeRound) => [probeValue(probeRound, text)])
      .with({ kind: "compare" }, ({ a, b }) => [a[text] ?? "", b[text] ?? ""])
      .otherwise(() => []);

  const resultText = (text: string) =>
    match(flow.round())
      .with({ kind: "compare" }, ({ a, b }) => fill(a[text] === b[text] ? labels.testSame : labels.testDiffer, { x: text, a: a[text] ?? "", b: b[text] ?? "" }))
      .otherwise(() => fill(labels.testProbe, { x: text, v: outputs(text)[0] ?? "" }));

  const test = async (text: string) => {
    const round = flow.round();
    if (!idle() || round.kind === "build" || !includes(round.sacks, text)) return;
    const bin = scene.held.bins[text];
    bin?.bump();
    if (includes(state.tested, text)) return toast(fill(labels.testedAgain, { result: resultText(text) }), "info");
    Object.assign(state, { isBusy: true, steps: state.steps + 1 });
    changed();
    const from = bin?.group.position.clone().setY(scene.plan.mill.loft + 0.5) ?? new THREE.Vector3();
    await Promise.all(
      map(scene.held.houses, ({ group }) => {
        const { position } = group;
        return scene.fly([from, new THREE.Vector3(from.x * 0.5 + position.x * 0.5, 2.4, 0), position.clone().setY(1.5)], 0.9);
      })
    );
    if (!alive()) return;
    const values = outputs(text);
    scene.held.houses.forEach(({ bump, group, spout }, index) => {
      bump();
      floatText(stage, group.localToWorld(spout.clone()), values[index] ?? "", stage.palette.ink);
    });
    Object.assign(state, { isBusy: false, tested: [...state.tested, text] });
    toast(resultText(text), "info");
    changed();
  };

  /** Other option cards that say the same thing as the right one, in other words. */
  const twins = (probeRound: ProbeRound, index: number) => filter(probeRound.options, (option, optionIndex) => optionIndex !== index && optionRight(probeRound, optionIndex));

  const answer = (index: number) => {
    const round = flow.round();
    if (!idle() || round.kind !== "probe" || !round.options[index]) return;
    if (!optionRight(round, index)) return penalize(optionText(labels, round, index, state.tested));
    const same = twins(round, index);
    const twin = same.length ? ` ${fill(labels.twinNote, { list: join(map(same, "text"), labels.listJoin) })}` : "";
    finishRound(`${round.done}${twin}`);
  };

  const verdict = (shouldSaySame: boolean) => {
    const round = flow.round();
    if (!idle() || round.kind !== "compare") return;
    if (shouldSaySame === sameMills(round)) return finishRound(round.done);
    penalize(compareText(labels, round, shouldSaySame));
  };

  return { test, answer, verdict };
}

export type Probe = ReturnType<typeof createProbe>;
