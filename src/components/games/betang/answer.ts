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
export function createAnswer(flow: Flow) {
  const { labels, state, finishRound, jump, changed, idle, penalize, toast } = flow;

  const startAsk = (index: number) => {
    const programRound = flow.program();
    const door = programRound?.ask?.[index];
    if (!programRound || door === undefined || !state.passed) return finishRound(null);
    const tiles = tilesOf(programRound, state.passed.tiles);
    const answer = firstTurn(programRound, state.passed.start, tiles, door);
    if (answer === null) return finishRound(null);
    Object.assign(state, {
      phase: "ask",
      isBusy: false,
      ask: { askIndex: index, door, answer, options: askOptions(answer, door) },
    });
    jump(door);
    changed();
  };

  /** The hint of the round, when the player's list is the standard one (it gives the same answer). */
  const hintFor = (door: number, answer: number) => {
    const programRound = flow.program();
    if (!programRound?.askHint) return "";
    const standard = firstTurn(
      programRound,
      programRound.solution.start,
      tilesOf(programRound, programRound.solution.tiles),
      door
    );
    return standard === answer ? ` ${fill(programRound.askHint, { x: doorText(door), n: answer })}` : "";
  };

  const pick = (optionIndex: number) => {
    const { ask } = state;
    const programRound = flow.program();
    if (!ask || !programRound || !idle() || state.phase !== "ask" || ask.options[optionIndex] === undefined) return;
    const isRight = ask.options[optionIndex] === ask.answer;
    const variables = { x: doorText(ask.door), n: ask.answer, w: ask.options[optionIndex] ?? "" };
    const text = `${fill(isRight ? labels.askRight : labels.askWrong, variables)}${hintFor(ask.door, ask.answer)}`;
    const isLast = ask.askIndex + 1 >= (programRound.ask?.length ?? 0);
    if (!isRight) {
      penalize(text);
      if (state.isDone) return;
    }
    if (!isLast) {
      if (isRight) toast(text, "good");
      return startAsk(ask.askIndex + 1);
    }
    state.ask = null;
    finishRound(isRight ? text : null, isRight, text);
  };

  const judge = (hasSaidValid: boolean) => {
    const round = flow.round();
    if (round.kind !== "judge" || !idle()) return;
    const isRight = hasSaidValid === round.valid;
    const text = fill(isRight ? labels.judgeRight : labels.judgeWrong, {
      verdict: round.valid ? labels.verdictValid : labels.verdictInvalid,
      why: round.why,
    });
    if (isRight) return finishRound(text);
    penalize(text);
    if (!state.isDone) finishRound(null, false, text);
  };

  return { startAsk, pick, judge };
}

export type Answer = ReturnType<typeof createAnswer>;
