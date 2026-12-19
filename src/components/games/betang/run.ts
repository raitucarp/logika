import { clamp, fromPairs, includes, map, mapValues, range, reduce, reverse, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText } from "../engine";
import type { Answer } from "./answer";
import type { Flow } from "./flow";
import { runProgram, type Call } from "./machine";
import { doorText } from "./rules";
import { fill } from "./text";
import { judgeProgram, overOf, SHOWN, type Verdict } from "./verdict";
import { faultTurn, missedDoor, whyText } from "./why";
import type { ProgramRound } from "./types";

/**
 * Running the program: Tingang walks the row and knocks, turn by turn,
 * while the roll call fills the ribbon. A broken turn stops the run at
 * that turn; a door never reached is visited afterwards and marked "?".
 * A good run may lead to Tambi Ruhui's questions, then the next round.
 */
export function createRun(flow: Flow, answer: Answer) {
  const { labels, state, scene, stage, tween, glide, changed, penalize, startValue, toast, finishRound, idle, alive } = flow;
  const { palette } = stage;
  const sequence = (steps: (() => Promise<void>)[]) =>
    reduce(steps, (p: Promise<void>, step) => p.then(() => (alive() ? step() : undefined)), Promise.resolve());

  /** One turn: walk to the door and knock (or stand while the gong sounds over an empty turn). */
  const turn = async (door: Call, isBad: boolean) => {
    if (door === null) {
      floatText(stage, scene.doorWorld(state.focus), labels.floatEmpty, palette.soga);
      state.chips = [...state.chips, { door: null, mark: isBad ? "bad" : "plain" }];
    } else {
      await glide(door, clamp(0.2 + Math.abs(door - state.focus) * 0.04, 0.25, 0.7));
      scene.body.knock();
      const isRepeat = includes(state.called, door);
      state.called = uniq([...state.called, door]);
      state.chips = [...state.chips, { door, mark: match(isBad)
        .returnType<"bad" | "repeat" | "plain">()
        .when(() => isBad, () => "bad")
        .when(() => isRepeat, () => "repeat")
        .otherwise(() => "plain") }];
      const word = match(isBad)
        .when(() => isBad, () => labels.floatOut)
        .when(() => isRepeat, () => labels.floatRepeat)
        .otherwise(() => doorText(door));
      floatText(stage, scene.doorWorld(door), word, match(isBad)
        .returnType<string>()
        .when(() => isBad, () => palette.soga)
        .when(() => isRepeat, () => palette.gold)
        .otherwise(() => palette.ink));
    }
    changed();
    await tween.wait(0.14);
  };

  const fail = ({ hint }: ProgramRound, verdict: Verdict, lists: Record<string, string>) => {
    const why = whyText(labels, verdict, lists);
    Object.assign(state, { isBusy: false, phase: "edit", fails: state.fails + 1 });
    penalize(state.fails > 1 ? `${why} ${hint}` : why, scene.doorWorld(state.focus));
  };

  const succeed = (programRound: ProgramRound, v: Extract<Verdict, { readonly kind: "ok" }>) => {
    const { repeatsOk, par, done } = programRound;
    const extra = [
      v.repeats > 0 && !repeatsOk ? fill(labels.okRepeats, { n: v.repeats, m: SHOWN }) : "",
      state.program.length > par ? fill(labels.okLonger, { len: state.program.length, par }) : "",
    ].join(" ");
    Object.assign(state, {
      tail: v.hasEnded ? "end" : "more",
      repeats: v.repeats,
      over: state.over + overOf(programRound, state.program.length, v.repeats),
      passed: { start: startValue(), tiles: state.program },
    });
    burst(stage, scene.doorWorld(state.focus), palette.gold, 24);
    if (programRound.ask?.length) {
      toast(`${done} ${extra}`.trim(), "good");
      return answer.startAsk(0);
    }
    finishRound(`${done} ${extra}`.trim());
  };

  const run = async () => {
    const programRound = flow.program();
    if (!programRound || !idle() || state.phase !== "edit") return;
    const start = startValue();
    const tiles = flow.tiles();
    const verdict = judgeProgram(programRound, start, tiles);
    if (verdict.kind === "blank") return toast(labels.whyBlank, "info");
    const lists = mapValues(programRound.lists ?? {}, "name");
    Object.assign(state, { isBusy: true, phase: "run", chips: [], tail: "none", called: [], turns: {}, repeats: null, ask: null });
    changed();
    const out = runProgram(programRound, start, tiles, 200);
    state.turns = fromPairs(reverse(map(out.calls, (call, index) => [call, index + 1])).filter(([c]) => c !== null));
    await match(verdict.kind)
      .with("last", () => glide(state.focus + 45, 2.2))
      .with("mute", () => sequence(map(take(out.trail, 8), (p) => () => glide(p, 0.3))))
      .otherwise(async () => {
        if (typeof start === "number") await glide(start, 0.35);
        const stop = faultTurn(verdict);
        const count = Math.min(scene.plan.ribbon, out.calls.length, stop ?? Infinity);
        await sequence(map(range(count), (index) => () => turn(out.calls[index] ?? null, index + 1 === stop)));
        const missed = missedDoor(verdict);
        if (missed !== null && alive()) {
          await glide(missed, clamp(Math.abs(missed - state.focus) * 0.06, 0.4, 1.2));
          floatText(stage, scene.doorWorld(missed), labels.floatMissing, palette.soga);
        }
      });
    if (!alive()) return;
    if (verdict.kind === "ok") return succeed(programRound, verdict);
    state.tail = "none";
    fail(programRound, verdict, lists);
  };

  return { run };
}

export type Run = ReturnType<typeof createRun>;
