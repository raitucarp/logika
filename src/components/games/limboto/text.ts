import { find, map, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { numQ, parseQ } from "./q";
import { parseSurd, showSurd } from "./surd";
import type { Clause, Labels, Spec, Step, Tool } from "./types";

/** Turns heights, levers and steps into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A height as written: "5/4", "√2 + 1/2". */
export const say = (v: string) => showSurd(parseSurd(v));

export const nameOf = ({ basins }: Spec, id: string) => find(basins, { id })?.name ?? id;
export const signOf = (spec: Spec, id: string) => find(spec.basins, { id })?.sign ?? nameOf(spec, id);

export function toolText(labels: Labels, spec: Spec, tool: Tool) {
  const { toolPump, toolRain, toolGate, toolPour, toolOn } = labels;
  const text = match(tool)
    .with({ kind: "rain" }, ({ by }) => (numQ(parseQ(by)) < 0 ? fill(toolPump, { by: say(by.replace(/^[-−]/, "")) }) : fill(toolRain, { by: say(by) })))
    .with({ kind: "gate" }, ({ at }) => fill(toolGate, { at: say(at) }))
    .with({ kind: "pour" }, ({ from, to }) => fill(toolPour, { from: signOf(spec, from), to: signOf(spec, to) }))
    .with({ kind: "valve" }, ({ sign }) => sign)
    .exhaustive();
  const basin = tool.kind === "pour" ? null : tool.basin;
  return spec.basins.length > 1 && basin ? fill(toolOn, { basin: signOf(spec, basin), tool: text }) : text;
}

export const VERDICTS: Clause[] = ["ok", "empty", "whole", "gap", "top"];

/** The plaques of a step, in order, with the id each click reports (the two zoom plaques come last). */
export function plaquesOf(labels: Labels, spec: Spec, step: Step): { id: string; text: string }[] {
  const { verdict, cmpHigher, cmpSame, dayPlaque, tiePlaque, zoomIn, zoomOut } = labels;
  const own = match(step)
    .with({ kind: "fill" }, ({ tools, claim }) => [
      ...map(tools, (tool, index) => ({ id: `tool:${index}`, text: toolText(labels, spec, tool) })),
      ...(claim ? [{ id: "claim", text: claim }] : []),
    ])
    .with({ kind: "higher" }, () => [])
    .with({ kind: "judge" }, () => map(VERDICTS, (clause) => ({ id: `verdict:${clause}`, text: verdict[clause] })))
    .with({ kind: "compare" }, ({ left, right }) => [
      { id: "cmp:left", text: fill(cmpHigher, { name: signOf(spec, left) }) },
      { id: "cmp:right", text: fill(cmpHigher, { name: signOf(spec, right) }) },
      { id: "cmp:same", text: cmpSame },
    ])
    .with({ kind: "sum" }, ({ claim }) => [{ id: "claim", text: claim }])
    .with({ kind: "rope" }, ({ days, rule, claim }) => [
      ...map(days, (_, index) => ({ id: `day:${index}`, text: fill(dayPlaque, { n: index + 1 }) })),
      ...(rule ? [{ id: "rule", text: rule }] : []),
      { id: "tie", text: tiePlaque },
      { id: "claim", text: claim },
    ])
    .exhaustive();
  return [...own, { id: "zoom:in", text: zoomIn }, { id: "zoom:out", text: zoomOut }];
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, spec: Spec, step: Step) {
  const { introFill, introHigher, introJudge, introCompare, introSum, introRope } = labels;
  const general = match(step)
    .with({ kind: "fill" }, ({ targets }) =>
      fill(introFill, { targets: map(toPairs(targets), ([id, v]) => `${nameOf(spec, id)} → ${say(v)}`).join(", ") })
    )
    .with({ kind: "higher" }, ({ ask }) => fill(introHigher, { ask: say(ask) }))
    .with({ kind: "judge" }, ({ text }) => `${text} ${introJudge}`)
    .with({ kind: "compare" }, ({ left, right }) => fill(introCompare, { left: nameOf(spec, left), right: nameOf(spec, right) }))
    .with({ kind: "sum" }, ({ ask, a, b, c }) => fill(introSum, { ask: say(ask), a: nameOf(spec, a), b: nameOf(spec, b), c: nameOf(spec, c) }))
    .with({ kind: "rope" }, () => introRope)
    .exhaustive();
  return step.say ? `${step.say} ${general}` : general;
}
