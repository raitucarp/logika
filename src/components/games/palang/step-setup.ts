import { constant, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { openClues, parentOf } from "./clues";
import { knownFrom } from "./clue-cells";
import { type Matrix } from "./rules";
import { blankKnown } from "./state";
import type { Step, TebakStep, TudingStep, CobaStep } from "./types";
import type { FlowDependencies } from "./flow";

const readIsMember = (isMember: boolean): boolean | null => isMember;

const copyTruthRow = (row: boolean[]) => map(row, readIsMember);

const seen = (matrix: Matrix) => map(matrix, copyTruthRow);

const readOwnCell = (row: boolean[], x: number) => !!row[x];

const ownOf = (matrix: Matrix) => map(matrix, readOwnCell);

export interface StepSetupContext {
  base: () => Matrix;
  state: FlowDependencies["state"];
  specification: FlowDependencies["specification"];
  length: number;
}

export const createStepSetup = ({ base, state, specification, length }: StepSetupContext) => {
  /** The whole table shown as it truly is (trying, counting). */
  const reveal = () => {
    const matrix = base();
    Object.assign(state, { truth: matrix, known: seen(matrix), diagonal: ownOf(matrix) });
  };

  const setup = (step: Step) => {
    const whenTebak = (tebakStep: TebakStep) => {
      const matrix = base();
      const clues = tebakStep.clues ?? [];
      const open = specification.open ?? [];
      Object.assign(state, {
        truth: matrix,
        known: knownFrom(matrix, open, openClues(clues, [])),
        diagonal: map(range(length), constant(null)),
        targetSeals: parentOf(matrix, open, clues),
      });
    };
    const whenTuding = (tudingStep: TudingStep) => {
      const own = ownOf(state.truth);
      const fillUndecidedHouse = (isMember: boolean | null, index: number) => isMember ?? own[index];
      Object.assign(state, { diagonal: map(state.diagonal, fillUndecidedHouse), claim: tudingStep.x });
    };
    const whenCoba = (cobaStep: CobaStep) => {
      reveal();
      state.claim = cobaStep.x;
    };
    const whenDiri = () => {
      const createEmptyRow = () => map(range(length), constant(false));
      const empty = map(range(length), createEmptyRow);
      Object.assign(state, { truth: empty, known: seen(empty), diagonal: map(range(length), constant(null)) });
    };
    const whenHitung = () => {
      reveal();
      Object.assign(state, { phase: "kartu", turn: 0, handed: [] });
    };
    const whenJebak = () => Object.assign(state, { phase: "d", fed: [], diagonalSet: [], known: blankKnown(length) });
    return match(step)
      .with({ kind: "tebak" }, whenTebak)
      .with({ kind: "tuding" }, whenTuding)
      .with({ kind: "coba" }, whenCoba)
      .with({ kind: "diri" }, whenDiri)
      .with({ kind: "hitung" }, whenHitung)
      .with({ kind: "jebak" }, whenJebak)
      .with({ kind: "pilih" }, constant(undefined))
      .exhaustive();
  };

  return { reveal, setup };
};
