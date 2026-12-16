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
  const { toast, mistake, finish, sync } = flow;

  const report = (s: FillStep, spills: string[]) => {
    const miss = first(unmet(state.levels, s.targets));
    if (!miss) return;
    const high = cmpSurd(miss.now, miss.want) > 0;
    const mark = high ? witness(miss.want, miss.now, gridOf(spec)) : witness(miss.now, miss.want, gridOf(spec));
    const vars = { basin: nameOf(spec, miss.id), mark: mark ? showQ(mark) : "", want: showSurd(miss.want), now: showSurd(miss.now) };
    state.flash = mark ? { marks: [mark], tone: "bad" } : null;
    const text = fill(high ? labels.tooHigh : labels.tooLow, vars);
    if (spills.length > 0) return toast(`${fill(labels.spill, { basin: nameOf(spec, spills[0]) })} ${text}`, "bad");
    toast(text, "info");
  };

  const useTool = (s: FillStep, i: number) => {
    const tool = s.tools[i];
    if (!tool) return;
    const result = applyTool(state.levels, tool);
    if (result.bad) return mistake(labels.valveBad[result.bad], null, tool.kind === "pour" ? tool.to : tool.basin);
    state.moves += 1;
    if (!s.explore && state.moves > s.par) state.wasted += 1;
    if (!result.changed) {
      toast(tool.kind === "pour" ? fill(labels.pourIdle, { basin: nameOf(spec, tool.from) }) : fill(labels.gateIdle, { basin: nameOf(spec, tool.kind === "gate" ? tool.basin : "") }), "info");
      return sync();
    }
    const spills = s.explore ? [] : spilled(state.levels, result.levels, s.targets);
    Object.assign(state, { levels: result.levels, spills: state.spills + spills.length, flash: null });
    if (targetsMet(state.levels, s.targets)) return void finish(s.done, null, first(keys(s.targets)) ?? null);
    report(s, spills);
    sync();
  };

  const claim = (s: FillStep) => {
    if (s.impossible) return void finish(s.done, null, first(keys(s.targets)) ?? null);
    mistake(labels.claimWrongFill, null, null);
  };

  const guard = <T extends unknown[]>(fn: (s: FillStep, ...args: T) => unknown) => (...args: T) => {
    const s = flow.step();
    if (!flow.idle() || s.kind !== "fill") return;
    fn(s, ...args);
  };

  return { useTool: guard(useTool), claim: guard(claim) };
}

export type Acts = ReturnType<typeof createActs>;
