import { first, keys } from "lodash-es";
import { gridOf } from "./focus";
import type { Flow } from "./flow";
import { witness } from "./marks";
import { showRational } from "./fractions";
import { applyTool, spilled, targetsMet, unmet } from "./rules";
import type { SessionState } from "./state";
import { compareSurd, showSurd } from "./surd";
import { fill, nameOf } from "./text";
import type { FillStep, Labels, Specification } from "./types";

type ActionFunction<Value extends unknown[]> = (fillStep: FillStep, ...actionArguments: Value) => unknown;

/**
 * The levers of a fill step. Every pull counts against the step's par; a
 * basin that rises above its target spills into the fish cages. After a
 * pull that misses, the toast names a mark that is wet but should be dry (or
 * dry but should be wet), found on the level's grids. A rule valve whose rule
 * is not a cut cannot be obeyed by water: that is a mistake, and its clause
 * says why. "No lever can" is right only where no gate reaches the target.
 */
export function createActs(specification: Specification, labels: Labels, state: SessionState, flow: Flow) {
  const { tooHigh, tooLow, spill, valveBad, pourIdle, gateIdle, claimWrongFill } = labels;
  const { toast, mistake, finish, synchronize, idle } = flow;

  const report = ({ targets }: FillStep, spills: string[]) => {
    const miss = first(unmet(state.levels, targets));
    if (!miss) return;
    const isHigh = compareSurd(miss.now, miss.want) > 0;
    const mark = isHigh
      ? witness(miss.want, miss.now, gridOf(specification))
      : witness(miss.now, miss.want, gridOf(specification));
    const variables = {
      basin: nameOf(specification, miss.id),
      mark: mark ? showRational(mark) : "",
      want: showSurd(miss.want),
      now: showSurd(miss.now),
    };
    state.flash = mark ? { marks: [mark], tone: "bad" } : null;
    const text = fill(isHigh ? tooHigh : tooLow, variables);
    if (spills.length > 0) return toast(`${fill(spill, { basin: nameOf(specification, spills[0]) })} ${text}`, "bad");
    toast(text, "info");
  };

  const chooseTool = (fillStep: FillStep, index: number) => {
    const { tools, explore, targetMoves, targets, done } = fillStep;
    const tool = tools[index];
    if (!tool) return;
    const result = applyTool(state.levels, tool);
    if (result.bad) return mistake(valveBad[result.bad], null, tool.kind === "pour" ? tool.to : tool.basin);
    state.moves += 1;
    if (!explore && state.moves > targetMoves) state.wasted += 1;
    if (!result.hasChanged) {
      toast(
        tool.kind === "pour"
          ? fill(pourIdle, { basin: nameOf(specification, tool.from) })
          : fill(gateIdle, { basin: nameOf(specification, tool.kind === "gate" ? tool.basin : "") }),
        "info"
      );
      return synchronize();
    }
    const spills = explore ? [] : spilled(state.levels, result.levels, targets);
    Object.assign(state, { levels: result.levels, spills: state.spills + spills.length, flash: null });
    if (targetsMet(state.levels, targets)) return void finish(done, null, first(keys(targets)) ?? null);
    report(fillStep, spills);
    synchronize();
  };

  const claim = (fillStep: FillStep) => {
    const { impossible, targets, done } = fillStep;
    if (impossible) return void finish(done, null, first(keys(targets)) ?? null);
    mistake(claimWrongFill, null, null);
  };

  const guard =
    <Value extends unknown[]>(action: ActionFunction<Value>) =>
    (...actionArguments: Value) => {
      const step = flow.step();
      if (!idle() || step.kind !== "fill") return;
      action(step, ...actionArguments);
    };

  return { chooseTool: guard(chooseTool), claim: guard(claim) };
}

export type Acts = ReturnType<typeof createActs>;
