import { first, keys } from "lodash-es";
import { gridOf } from "./focus";
import type { Flow } from "./flow";
import { witness } from "./marks";
import { showQ } from "./q";
import { applyTool, spilled, targetsMet, unmet } from "./rules";
import type { SessionState } from "./state";
import { cmpSurd, showSurd } from "./surd";
import { fill, nameOf } from "./text";
import type { FillStep, Labels, Spec } from "./types";

/**
 * The levers of a fill step. Every pull counts against the step's par; a
 * basin that rises above its target spills into the fish cages. After a
 * pull that misses, the toast names a mark that is wet but should be dry (or
 * dry but should be wet), found on the level's grids. A rule valve whose rule
 * is not a cut cannot be obeyed by water: that is a mistake, and its clause
 * says why. "No lever can" is right only where no gate reaches the target.
 */
export function createActs(spec: Spec, labels: Labels, state: SessionState, flow: Flow) {
  const { tooHigh, tooLow, spill, valveBad, pourIdle, gateIdle, claimWrongFill } = labels;
  const { toast, mistake, finish, sync, idle } = flow;

  const report = ({ targets }: FillStep, spills: string[]) => {
    const miss = first(unmet(state.levels, targets));
    if (!miss) return;
    const isHigh = cmpSurd(miss.now, miss.want) > 0;
    const mark = isHigh ? witness(miss.want, miss.now, gridOf(spec)) : witness(miss.now, miss.want, gridOf(spec));
    const vars = { basin: nameOf(spec, miss.id), mark: mark ? showQ(mark) : "", want: showSurd(miss.want), now: showSurd(miss.now) };
    state.flash = mark ? { marks: [mark], tone: "bad" } : null;
    const text = fill(isHigh ? tooHigh : tooLow, vars);
    if (spills.length > 0) return toast(`${fill(spill, { basin: nameOf(spec, spills[0]) })} ${text}`, "bad");
    toast(text, "info");
  };

  const useTool = (fillStep: FillStep, index: number) => {
    const { tools, explore, par, targets, done } = fillStep;
    const tool = tools[index];
    if (!tool) return;
    const result = applyTool(state.levels, tool);
    if (result.bad) return mistake(valveBad[result.bad], null, tool.kind === "pour" ? tool.to : tool.basin);
    state.moves += 1;
    if (!explore && state.moves > par) state.wasted += 1;
    if (!result.hasChanged) {
      toast(tool.kind === "pour" ? fill(pourIdle, { basin: nameOf(spec, tool.from) }) : fill(gateIdle, { basin: nameOf(spec, tool.kind === "gate" ? tool.basin : "") }), "info");
      return sync();
    }
    const spills = explore ? [] : spilled(state.levels, result.levels, targets);
    Object.assign(state, { levels: result.levels, spills: state.spills + spills.length, flash: null });
    if (targetsMet(state.levels, targets)) return void finish(done, null, first(keys(targets)) ?? null);
    report(fillStep, spills);
    sync();
  };

  const claim = (fillStep: FillStep) => {
    const { impossible, targets, done } = fillStep;
    if (impossible) return void finish(done, null, first(keys(targets)) ?? null);
    mistake(claimWrongFill, null, null);
  };

  const guard = <T extends unknown[]>(action: (fillStep: FillStep, ...args: T) => unknown) => (...args: T) => {
    const step = flow.step();
    if (!idle() || step.kind !== "fill") return;
    action(step, ...args);
  };

  return { useTool: guard(useTool), claim: guard(claim) };
}

export type Acts = ReturnType<typeof createActs>;
