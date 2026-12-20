import { filter, map } from "lodash-es";
import { match } from "ts-pattern";
import type { BoardLine, LineTone } from "./board";
import { activeOf, clashesOf } from "./relation";
import { idOf } from "./hud-items";
import { type SessionState } from "./session-types";
import { fill, lineOf } from "./text";
import type { Labels, Specification, Testimony } from "./types";

interface HasArrivedInput {
  age: Testimony;
}

interface CreateBoardLineInput {
  age: Testimony;
  index: number;
}

export const whenNotKin = () => "clash" as const;

const createAgedTestimony = (testimony: Testimony, index: number) => ({ age: testimony, index });

const whenStruck = () => "struck" as const;

const whenMine = () => "mine" as const;

const otherwiseTone = () => "plain" as const;

export interface BoardLinesContext {
  modulus: Specification["modulus"];
  ruleLine: Labels["ruleLine"];
  specification: Specification;
  testimonies: Specification["testimonies"];
  labels: Labels;
}

export const createBoardLines = ({ modulus, ruleLine, specification, testimonies, labels }: BoardLinesContext) => {
  const boardOf = (state: SessionState): BoardLine[] => {
    if (modulus) return [{ index: -1, text: fill(ruleLine, { n: modulus }), tone: "plain" }];
    const clashes = map(clashesOf(activeOf(specification, state.placed, state.struck)), "index");
    const picked = state.selected?.figure ? idOf(state.selected.figure) : "";
    const hasArrived = ({ age }: HasArrivedInput) => (age.after ?? 0) <= state.placed;
    const shown = filter(map(testimonies ?? [], createAgedTestimony), hasArrived);
    const createBoardLine = ({ age, index }: CreateBoardLineInput) => {
      const tone: LineTone = match({
        isStruck: state.struck.includes(index),
        isClash: clashes.includes(index),
        isMine: age.first === picked || age.second === picked,
      })
        .with({ isStruck: true }, whenStruck)
        .with({ isClash: true }, whenNotKin)
        .with({ isMine: true }, whenMine)
        .otherwise(otherwiseTone);
      // Struck lines keep their grid cell: the grey look alone marks them.
      return { index, text: lineOf(labels, age), tone };
    };
    return map(shown, createBoardLine);
  };

  return { boardOf };
};
