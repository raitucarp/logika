import { compact, constant, filter, map, min, padStart } from "lodash-es";
import { P, match } from "ts-pattern";
import type { HudItem } from "../engine";
import { builtOf } from "./rules";
import type { Labels, Specification, Testimony } from "./types";
import type { SessionState } from "./session-types";

interface WhenOneInput {
  figure: string;
}

interface WhenWithPlotInput {
  plot: number;
}

export const idOf = (key: string) => key.split("@")[0];

/** Housings still needed before the next held-back testimony arrives, or null when none is left. */
export const nextNews = ({ testimonies }: Specification, state: SessionState) => {
  const isHeldBack = ({ after }: Testimony) => (after ?? 0) > state.placed;
  const countHousingsLeft = ({ after }: Testimony) => (after ?? 0) - state.placed;
  return min(map(filter(testimonies ?? [], isHeldBack), countHousingsLeft)) ?? null;
};

export const clock = (seconds: number) => {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${padStart(String(wholeSeconds % 60), 2, "0")}`;
};

const whenOne = ({ figure }: WhenOneInput) => idOf(figure);

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const {
    plotWord,
    none,
    hudTime,
    hudChances,
    hudProposal,
    hudGuess,
    guessValue,
    hudGate,
    hudRoofs,
    hudLabor,
    hudHouses,
    hudNews,
    hudPick,
  } = labels;
  const { gateCap, proposals, strict, targetMoves } = specification;
  const news = nextNews(specification, state);
  const houses = builtOf(state.houses).length;
  const waiting = state.gate.length + state.pending.length;
  const cap = gateCap;
  const whenWithPlot = ({ plot }: WhenWithPlotInput) => `${plotWord} ${plot + 1}`;
  const pick = match(state.selected)
    .with({ figure: P.string.minLength(1) }, whenOne)
    .with({ plot: P.number }, whenWithPlot)
    .otherwise(constant(none));
  const time: HudItem | null =
    state.time !== null
      ? { label: hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" }
      : null;
  const chances: HudItem = {
    label: hudChances,
    value: `${state.chances}/${specification.chances}`,
    tone: state.chances <= 1 ? "bad" : "default",
  };
  if (state.phase === "audit")
    return [{ label: hudProposal, value: `${state.proposal + 1}/${proposals?.length ?? 1}` }, chances];
  if (state.phase === "declare") return compact([{ label: hudGuess, value: guessValue, tone: "warn" }, chances, time]);
  return compact([
    {
      label: hudGate,
      value: cap ? `${state.gate.length}/${cap}` : `${waiting}`,
      tone: cap && state.gate.length >= cap - 1 ? "warn" : "default",
    },
    { label: hudRoofs, value: `${state.roofs}`, tone: state.roofs === 0 ? "warn" : "default" },
    strict
      ? null
      : {
          label: hudLabor,
          value: `${state.labor}/${specification.labor}`,
          tone: state.moves > targetMoves ? "warn" : "good",
        },
    chances,
    { label: hudHouses, value: `${houses}` },
    news !== null ? { label: hudNews, value: `${news}`, tone: "warn" } : null,
    time,
    { label: hudPick, value: pick, tone: state.selected ? "good" : "default" },
  ] satisfies (HudItem | null)[]);
}
