import { constant, find, map, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { rationalToNumber, parseRational } from "./fractions";
import { parseSurd, showSurd } from "./surd";
import type {
  Clause,
  Labels,
  Specification,
  Step,
  Tool,
  FillStep,
  CompareStep,
  SumStep,
  RopeStep,
  HigherStep,
  JudgeStep,
} from "./types";

interface WhenRainInput {
  by: string;
}

interface WhenGateInput {
  at: string;
}

interface WhenPourInput {
  from: string;
  to: string;
}

interface WhenValveInput {
  sign: string;
}

/** Turns heights, levers and steps into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A height as written: "5/4", "√2 + 1/2". */
export const say = (heightText: string) => showSurd(parseSurd(heightText));

export const nameOf = ({ basins }: Specification, id: string) => find(basins, { id })?.name ?? id;
export const signOf = (specification: Specification, id: string) =>
  find(specification.basins, { id })?.sign ?? nameOf(specification, id);

const whenValve = ({ sign }: WhenValveInput) => sign;

export function toolText(labels: Labels, specification: Specification, tool: Tool) {
  const { toolPump, toolRain, toolGate, toolPour, toolOn } = labels;
  const whenRain = ({ by }: WhenRainInput) =>
    rationalToNumber(parseRational(by)) < 0
      ? fill(toolPump, { by: say(by.replace(/^[-−]/, "")) })
      : fill(toolRain, { by: say(by) });
  const whenGate = ({ at }: WhenGateInput) => fill(toolGate, { at: say(at) });
  const whenPour = ({ from, to }: WhenPourInput) =>
    fill(toolPour, { from: signOf(specification, from), to: signOf(specification, to) });
  const text = match(tool)
    .with({ kind: "rain" }, whenRain)
    .with({ kind: "gate" }, whenGate)
    .with({ kind: "pour" }, whenPour)
    .with({ kind: "valve" }, whenValve)
    .exhaustive();
  const basin = tool.kind === "pour" ? null : tool.basin;
  return specification.basins.length > 1 && basin
    ? fill(toolOn, { basin: signOf(specification, basin), tool: text })
    : text;
}

export const VERDICTS: Clause[] = ["ok", "empty", "whole", "gap", "top"];

const whenHigherPlaques = () => [];
const whenSumPlaques = ({ claim }: SumStep) => [{ id: "claim", text: claim }];

/** The plaques of a step, in order, with the id each click reports (the two zoom plaques come last). */
export function plaquesOf(labels: Labels, specification: Specification, step: Step): { id: string; text: string }[] {
  const { verdict, compareHigher, compareSame, dayPlaque, tiePlaque, zoomIn, zoomOut } = labels;
  const whenFillPlaques = ({ tools, claim }: FillStep) => {
    const createToolPlaque = (tool: Tool, index: number) => ({
      id: `tool:${index}`,
      text: toolText(labels, specification, tool),
    });
    return [...map(tools, createToolPlaque), ...(claim ? [{ id: "claim", text: claim }] : [])];
  };
  const whenJudgePlaques = () => {
    const createVerdictPlaque = (clause: Clause) => ({ id: `verdict:${clause}`, text: verdict[clause] });
    return map(VERDICTS, createVerdictPlaque);
  };
  const whenComparePlaques = ({ left, right }: CompareStep) => [
    { id: "cmp:left", text: fill(compareHigher, { name: signOf(specification, left) }) },
    { id: "cmp:right", text: fill(compareHigher, { name: signOf(specification, right) }) },
    { id: "cmp:same", text: compareSame },
  ];
  const whenRope = ({ days, rule, claim }: RopeStep) => {
    const createDayPlaque = (_: string, index: number) => ({
      id: `day:${index}`,
      text: fill(dayPlaque, { n: index + 1 }),
    });
    return [
      ...map(days, createDayPlaque),
      ...(rule ? [{ id: "rule", text: rule }] : []),
      { id: "tie", text: tiePlaque },
      { id: "claim", text: claim },
    ];
  };
  const own = match(step)
    .with({ kind: "fill" }, whenFillPlaques)
    .with({ kind: "higher" }, whenHigherPlaques)
    .with({ kind: "judge" }, whenJudgePlaques)
    .with({ kind: "compare" }, whenComparePlaques)
    .with({ kind: "sum" }, whenSumPlaques)
    .with({ kind: "rope" }, whenRope)
    .exhaustive();
  return [...own, { id: "zoom:in", text: zoomIn }, { id: "zoom:out", text: zoomOut }];
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, specification: Specification, step: Step) {
  const { introFill, introHigher, introJudge, introCompare, introSum, introRope } = labels;
  const whenFillIntro = ({ targets }: FillStep) => {
    const createTarget = ([id, heightText]: [string, string]) => `${nameOf(specification, id)} → ${say(heightText)}`;
    return fill(introFill, { targets: map(toPairs(targets), createTarget).join(", ") });
  };
  const whenHigherIntro = ({ ask }: HigherStep) => fill(introHigher, { ask: say(ask) });
  const whenJudgeIntro = ({ text }: JudgeStep) => `${text} ${introJudge}`;
  const whenCompareIntro = ({ left, right }: CompareStep) =>
    fill(introCompare, { left: nameOf(specification, left), right: nameOf(specification, right) });
  const whenSumIntro = ({ ask, firstBasin, secondBasin, canal }: SumStep) =>
    fill(introSum, {
      ask: say(ask),
      a: nameOf(specification, firstBasin),
      b: nameOf(specification, secondBasin),
      c: nameOf(specification, canal),
    });
  const general = match(step)
    .with({ kind: "fill" }, whenFillIntro)
    .with({ kind: "higher" }, whenHigherIntro)
    .with({ kind: "judge" }, whenJudgeIntro)
    .with({ kind: "compare" }, whenCompareIntro)
    .with({ kind: "sum" }, whenSumIntro)
    .with({ kind: "rope" }, constant(introRope))
    .exhaustive();
  return step.say ? `${step.say} ${general}` : general;
}
