import { firstTurn } from "./machine";
import type { Flow } from "./flow";
import { doorText } from "./rules";
import { fill } from "./text";
import { tilesOf } from "./current";
import { askOptions } from "./verdict";

/**
 * Answers: Tambi Ruhui's "at which turn is door x called?" after a good
 * run (the turn is computed from the player's own program, so a door far
 * beyond the shown ribbon is reached by understanding the pattern), and
 * the verdict on Bue Itak's proposals. A wrong answer costs a lamp and is
 * explained; the round then goes on.
 */
export function createAnswer(f: Flow) {
  const { labels, state } = f;

  const startAsk = (i: number) => {
    const r = f.program();
    const door = r?.ask?.[i];
    if (!r || door === undefined || !state.passed) return f.finishRound(null);
    const tiles = tilesOf(r, state.passed.tiles);
    const answer = firstTurn(r, state.passed.start, tiles, door);
    if (answer === null) return f.finishRound(null);
    Object.assign(state, { phase: "ask", busy: false, ask: { i, door, answer, options: askOptions(answer, door) } });
    f.jump(door);
    f.changed();
  };

  /** The hint of the round, when the player's list is the standard one (it gives the same answer). */
  const hintFor = (door: number, answer: number) => {
    const r = f.program();
    if (!r?.askHint) return "";
    const standard = firstTurn(r, r.solution.start, tilesOf(r, r.solution.tiles), door);
    return standard === answer ? ` ${fill(r.askHint, { x: doorText(door), n: answer })}` : "";
  };

  const pick = (k: number) => {
    const q = state.ask;
    const r = f.program();
    if (!q || !r || !f.idle() || state.phase !== "ask" || q.options[k] === undefined) return;
    const right = q.options[k] === q.answer;
    const vars = { x: doorText(q.door), n: q.answer, w: q.options[k] ?? "" };
    const text = `${fill(right ? labels.askRight : labels.askWrong, vars)}${hintFor(q.door, q.answer)}`;
    const last = q.i + 1 >= (r.ask?.length ?? 0);
    if (!right) {
      f.penalize(text);
      if (state.done) return;
    }
    if (!last) {
      if (right) f.toast(text, "good");
      return startAsk(q.i + 1);
    }
    state.ask = null;
    f.finishRound(right ? text : null, right, text);
  };

  const judge = (saysValid: boolean) => {
    const r = f.round();
    if (r.kind !== "judge" || !f.idle()) return;
    const right = saysValid === r.valid;
    const text = fill(right ? labels.judgeRight : labels.judgeWrong, { verdict: r.valid ? labels.verdictValid : labels.verdictInvalid, why: r.why });
    if (right) return f.finishRound(text);
    f.penalize(text);
    if (!state.done) f.finishRound(null, false, text);
  };

  return { startAsk, pick, judge };
}

export type Answer = ReturnType<typeof createAnswer>;
