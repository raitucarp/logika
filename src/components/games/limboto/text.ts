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

export const nameOf = (spec: Spec, id: string) => find(spec.basins, { id })?.name ?? id;
export const signOf = (spec: Spec, id: string) => find(spec.basins, { id })?.sign ?? nameOf(spec, id);

export function toolText(labels: Labels, spec: Spec, tool: Tool) {
  const text = match(tool)
    .with({ kind: "rain" }, (t) => (numQ(parseQ(t.by)) < 0 ? fill(labels.toolPump, { by: say(t.by.replace(/^[-−]/, "")) }) : fill(labels.toolRain, { by: say(t.by) })))
    .with({ kind: "gate" }, (t) => fill(labels.toolGate, { at: say(t.at) }))
    .with({ kind: "pour" }, (t) => fill(labels.toolPour, { from: signOf(spec, t.from), to: signOf(spec, t.to) }))
    .with({ kind: "valve" }, (t) => t.sign)
    .exhaustive();
  const basin = tool.kind === "pour" ? null : tool.basin;
  return spec.basins.length > 1 && basin ? fill(labels.toolOn, { basin: signOf(spec, basin), tool: text }) : text;
}

export const VERDICTS: Clause[] = ["ok", "empty", "whole", "gap", "top"];

/** The plaques of a step, in order, with the id each click reports (the two zoom plaques come last). */
export function plaquesOf(labels: Labels, spec: Spec, step: Step): { id: string; text: string }[] {
  const own = match(step)
    .with({ kind: "fill" }, (s) => [
      ...map(s.tools, (t, i) => ({ id: `tool:${i}`, text: toolText(labels, spec, t) })),
      ...(s.claim ? [{ id: "claim", text: s.claim }] : []),
    ])
    .with({ kind: "higher" }, () => [])
    .with({ kind: "judge" }, () => map(VERDICTS, (v) => ({ id: `verdict:${v}`, text: labels.verdict[v] })))
    .with({ kind: "compare" }, (s) => [
      { id: "cmp:left", text: fill(labels.cmpHigher, { name: signOf(spec, s.left) }) },
      { id: "cmp:right", text: fill(labels.cmpHigher, { name: signOf(spec, s.right) }) },
      { id: "cmp:same", text: labels.cmpSame },
    ])
    .with({ kind: "sum" }, (s) => [{ id: "claim", text: s.claim }])
    .with({ kind: "rope" }, (s) => [
      ...map(s.days, (_, i) => ({ id: `day:${i}`, text: fill(labels.dayPlaque, { n: i + 1 }) })),
      ...(s.rule ? [{ id: "rule", text: s.rule }] : []),
      { id: "tie", text: labels.tiePlaque },
      { id: "claim", text: s.claim },
    ])
    .exhaustive();
  return [...own, { id: "zoom:in", text: labels.zoomIn }, { id: "zoom:out", text: labels.zoomOut }];
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, spec: Spec, step: Step) {
  const general = match(step)
    .with({ kind: "fill" }, (s) =>
      fill(labels.introFill, { targets: map(toPairs(s.targets), ([id, v]) => `${nameOf(spec, id)} → ${say(v)}`).join(", ") })
    )
    .with({ kind: "higher" }, (s) => fill(labels.introHigher, { ask: say(s.ask) }))
    .with({ kind: "judge" }, (s) => `${s.text} ${labels.introJudge}`)
    .with({ kind: "compare" }, (s) => fill(labels.introCompare, { left: nameOf(spec, s.left), right: nameOf(spec, s.right) }))
    .with({ kind: "sum" }, (s) => fill(labels.introSum, { ask: say(s.ask), a: nameOf(spec, s.a), b: nameOf(spec, s.b), c: nameOf(spec, s.c) }))
    .with({ kind: "rope" }, () => labels.introRope)
    .exhaustive();
  return step.say ? `${step.say} ${general}` : general;
}
