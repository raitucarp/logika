import * as THREE from "three";
import { filter, includes, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import type { Flow } from "./flow";
import { optionRight, sameMills } from "./rules";
import { fill, probeValue } from "./text";
import { compareText, optionText } from "./verdict";
import type { ProbeRound, CompareRound } from "./types";
import type { makeHouse } from "./pieces";

type House = ReturnType<typeof makeHouse>;

interface Option {
  readonly text: string;
  readonly values: Record<string, string>;
}

const otherwiseNoOutputs = () => [];

/**
 * Sealed mills: send a test sack in (it rides the chute into the closed
 * house and its value pops out of the spout), then pick the option card the
 * mill follows, or say whether two differently geared mills are the same
 * function. Testing a sack twice costs nothing; each new sack is one test.
 */
export function createProbe(flow: Flow) {
  const { labels, scene, state, toast, changed, stage, idle, penalize, finishRound, alive } = flow;

  /** The values each house gives a sack. */
  const outputs = (text: string): string[] => {
    const whenProbe = (probeRound: ProbeRound) => [probeValue(probeRound, text)];
    const whenCompareOutputs = ({ firstMill, secondMill }: CompareRound) => [
      firstMill[text] ?? "",
      secondMill[text] ?? "",
    ];
    return match(flow.round())
      .with({ kind: "probe" }, whenProbe)
      .with({ kind: "compare" }, whenCompareOutputs)
      .otherwise(otherwiseNoOutputs);
  };

  const resultText = (text: string) => {
    const whenCompareResult = ({ firstMill, secondMill }: CompareRound) =>
      fill(firstMill[text] === secondMill[text] ? labels.testSame : labels.testDiffer, {
        x: text,
        a: firstMill[text] ?? "",
        b: secondMill[text] ?? "",
      });
    const otherwiseProbeResult = () => fill(labels.testProbe, { x: text, v: outputs(text)[0] ?? "" });
    return match(flow.round()).with({ kind: "compare" }, whenCompareResult).otherwise(otherwiseProbeResult);
  };

  const test = async (text: string) => {
    const round = flow.round();
    if (!idle() || round.kind === "build" || !includes(round.sacks, text)) return;
    const bin = scene.held.bins[text];
    bin?.bump();
    if (includes(state.tested, text)) return toast(fill(labels.testedAgain, { result: resultText(text) }), "info");
    Object.assign(state, { isBusy: true, steps: state.steps + 1 });
    changed();
    const from = bin?.group.position.clone().setY(scene.plan.mill.loft + 0.5) ?? new THREE.Vector3();
    const flySackToHouse = ({ group }: House) => {
      const { position } = group;
      return scene.fly(
        [from, new THREE.Vector3(from.x * 0.5 + position.x * 0.5, 2.4, 0), position.clone().setY(1.5)],
        0.9
      );
    };
    await Promise.all(map(scene.held.houses, flySackToHouse));
    if (!alive()) return;
    const values = outputs(text);
    const showHouseResult = ({ bump, group, spout }: House, index: number) => {
      bump();
      floatText(stage, group.localToWorld(spout.clone()), values[index] ?? "", stage.palette.ink);
    };
    scene.held.houses.forEach(showHouseResult);
    Object.assign(state, { isBusy: false, tested: [...state.tested, text] });
    toast(resultText(text), "info");
    changed();
  };

  /** Other option cards that say the same thing as the right one, in other words. */
  const twins = (probeRound: ProbeRound, index: number) => {
    const isEquivalentRightOption = (option: Option, optionIndex: number) =>
      optionIndex !== index && optionRight(probeRound, optionIndex);
    return filter(probeRound.options, isEquivalentRightOption);
  };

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
