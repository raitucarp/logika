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
export function createRun(f: Flow, answer: Answer) {
  const { labels, state, scene, stage, tween } = f;
  const { palette } = stage;
  const sequence = (steps: (() => Promise<void>)[]) =>
    reduce(steps, (p: Promise<void>, step) => p.then(() => (f.alive() ? step() : undefined)), Promise.resolve());

  /** One turn: walk to the door and knock (or stand while the gong sounds over an empty turn). */
  const turn = async (door: Call, bad: boolean) => {
    if (door === null) {
      floatText(stage, scene.doorWorld(state.focus), labels.floatEmpty, palette.soga);
      state.chips = [...state.chips, { door: null, mark: bad ? "bad" : "plain" }];
    } else {
      await f.glide(door, clamp(0.2 + Math.abs(door - state.focus) * 0.04, 0.25, 0.7));
      scene.body.knock();
      const repeat = includes(state.called, door);
      state.called = uniq([...state.called, door]);
      state.chips = [...state.chips, { door, mark: bad ? "bad" : repeat ? "repeat" : "plain" }];
      const word = bad ? labels.floatOut : repeat ? labels.floatRepeat : doorText(door);
      floatText(stage, scene.doorWorld(door), word, bad ? palette.soga : repeat ? palette.gold : palette.ink);
    }
    f.changed();
    await tween.wait(0.14);
  };

  const fail = (r: ProgramRound, v: Verdict, lists: Record<string, string>) => {
    const why = whyText(labels, v, lists);
    Object.assign(state, { busy: false, phase: "edit", fails: state.fails + 1 });
    f.penalize(state.fails > 1 ? `${why} ${r.hint}` : why, scene.doorWorld(state.focus));
  };

  const succeed = (r: ProgramRound, v: Extract<Verdict, { kind: "ok" }>) => {
    const extra = [
      v.repeats > 0 && !r.repeatsOk ? fill(labels.okRepeats, { n: v.repeats, m: SHOWN }) : "",
      state.program.length > r.par ? fill(labels.okLonger, { len: state.program.length, par: r.par }) : "",
    ].join(" ");
    Object.assign(state, {
      tail: v.ended ? "end" : "more",
      repeats: v.repeats,
      over: state.over + overOf(r, state.program.length, v.repeats),
      passed: { start: f.startValue(), tiles: state.program },
    });
    burst(stage, scene.doorWorld(state.focus), palette.gold, 24);
    if (r.ask?.length) {
      f.toast(`${r.done} ${extra}`.trim(), "good");
      return answer.startAsk(0);
    }
    f.finishRound(`${r.done} ${extra}`.trim());
  };

  const run = async () => {
    const r = f.program();
    if (!r || !f.idle() || state.phase !== "edit") return;
    const start = f.startValue();
    const tiles = f.tiles();
    const v = judgeProgram(r, start, tiles);
    if (v.kind === "blank") return f.toast(labels.whyBlank, "info");
    const lists = mapValues(r.lists ?? {}, "name");
    Object.assign(state, { busy: true, phase: "run", chips: [], tail: "none", called: [], turns: {}, repeats: null, ask: null });
    f.changed();
    const out = runProgram(r, start, tiles, 200);
    state.turns = fromPairs(reverse(map(out.calls, (c, i) => [c, i + 1])).filter(([c]) => c !== null));
    await match(v.kind)
      .with("last", () => f.glide(state.focus + 45, 2.2))
      .with("mute", () => sequence(map(take(out.trail, 8), (p) => () => f.glide(p, 0.3))))
      .otherwise(async () => {
        if (typeof start === "number") await f.glide(start, 0.35);
        const stop = faultTurn(v);
        const count = Math.min(scene.plan.ribbon, out.calls.length, stop ?? Infinity);
        await sequence(map(range(count), (i) => () => turn(out.calls[i] ?? null, i + 1 === stop)));
        const missed = missedDoor(v);
        if (missed !== null && f.alive()) {
          await f.glide(missed, clamp(Math.abs(missed - state.focus) * 0.06, 0.4, 1.2));
          floatText(stage, scene.doorWorld(missed), labels.floatMissing, palette.soga);
        }
      });
    if (!f.alive()) return;
    if (v.kind === "ok") return succeed(r, v);
    state.tail = "none";
    fail(r, v, lists);
  };

  return { run };
}

export type Run = ReturnType<typeof createRun>;
