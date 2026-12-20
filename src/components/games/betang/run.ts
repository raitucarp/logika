import { clamp, fromPairs, map, mapValues, range, reverse, take } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText } from "../engine";
import type { Answer } from "./answer";
import type { Flow } from "./flow";
import { runProgram, type Call } from "./machine";
import { fill } from "./text";
import { judgeProgram, overOf, SHOWN, type Verdict } from "./verdict";
import { faultTurn, missedDoor, whyText } from "./why";
import type { ProgramRound } from "./types";
import { createRunTurn } from "./run-turn";

interface OkVerdict {
  readonly kind: "ok";
}

/**
 * Running the program: Tingang walks the row and knocks, turn by turn,
 * while the roll call fills the ribbon. A broken turn stops the run at
 * that turn; a door never reached is visited afterwards and marked "?".
 * A good run may lead to Tambi Ruhui's questions, then the next round.
 */
export function createRun(flow: Flow, answer: Answer) {
  const { labels, state, scene, stage, tween, glide, changed, penalize, startValue, toast, finishRound, idle, alive } =
    flow;
  const { palette } = stage;
  const { sequence, turn } = createRunTurn({ alive, stage, scene, state, labels, palette, glide, changed, tween });

  const fail = ({ hint }: ProgramRound, verdict: Verdict, lists: Record<string, string>) => {
    const why = whyText(labels, verdict, lists);
    Object.assign(state, { isBusy: false, phase: "edit", fails: state.fails + 1 });
    penalize(state.fails > 1 ? `${why} ${hint}` : why, scene.doorWorld(state.focus));
  };

  const succeed = (programRound: ProgramRound, okVerdict: Extract<Verdict, OkVerdict>) => {
    const { repeatsOk, fewestTiles, done } = programRound;
    const extra = [
      okVerdict.repeats > 0 && !repeatsOk ? fill(labels.okRepeats, { n: okVerdict.repeats, m: SHOWN }) : "",
      state.program.length > fewestTiles ? fill(labels.okLonger, { len: state.program.length, par: fewestTiles }) : "",
    ].join(" ");
    Object.assign(state, {
      tail: okVerdict.hasEnded ? "end" : "more",
      repeats: okVerdict.repeats,
      over: state.over + overOf(programRound, state.program.length, okVerdict.repeats),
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
    Object.assign(state, {
      isBusy: true,
      phase: "run",
      chips: [],
      tail: "none",
      called: [],
      turns: {},
      repeats: null,
      ask: null,
    });
    changed();
    const out = runProgram(programRound, start, tiles, 200);
    const toCallTurnEntry = (call: Call, index: number) => [call, index + 1];
    const hasCall = ([call]: Call[]) => call !== null;
    state.turns = fromPairs(reverse(map(out.calls, toCallTurnEntry)).filter(hasCall));
    const whenLast = () => glide(state.focus + 45, 2.2);
    const whenMute = () => {
      const createDoorGlide = (door: number) => () => glide(door, 0.3);
      return sequence(map(take(out.trail, 8), createDoorGlide));
    };
    const otherwisePlayTurns = async () => {
      if (typeof start === "number") await glide(start, 0.35);
      const stop = faultTurn(verdict);
      const count = Math.min(scene.plan.ribbon, out.calls.length, stop ?? Infinity);
      const createTurnStep = (index: number) => () => turn(out.calls[index] ?? null, index + 1 === stop);
      await sequence(map(range(count), createTurnStep));
      const missed = missedDoor(verdict);
      if (missed !== null && alive()) {
        await glide(missed, clamp(Math.abs(missed - state.focus) * 0.06, 0.4, 1.2));
        floatText(stage, scene.doorWorld(missed), labels.floatMissing, palette.soga);
      }
    };
    await match(verdict.kind).with("last", whenLast).with("mute", whenMute).otherwise(otherwisePlayTurns);
    if (!alive()) return;
    if (verdict.kind === "ok") return succeed(programRound, verdict);
    state.tail = "none";
    fail(programRound, verdict, lists);
  };

  return { run };
}

export type Run = ReturnType<typeof createRun>;
