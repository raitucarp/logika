import { constant, some } from "lodash-es";
import { match } from "ts-pattern";
import { canTidy, loadOf } from "./builds";
import type { Flow } from "./flow";
import { press, verified } from "./rules";
import { BANKS } from "./core";
import type { SessionState } from "./state";
import { fill, countPempek, representativeText } from "./text";
import type { BankId, Labels, Specification, Representative, MoveSpecification } from "./types";
import type { Core } from "./core";

interface Outcome {
  core: Core;
}

interface WhenFullInput {
  bank: BankId;
  representative: Representative;
}

interface WhenRawInput {
  bank: BankId;
}

const isRingkas = (moveSpecification: MoveSpecification) => moveSpecification.operation === "ringkas";

export interface LeverWorkContext {
  specification: Specification;
  state: SessionState;
  floatAt: Flow["floatAt"];
  palette: Flow["palette"];
  flow: Flow;
  told: Set<number>;
  tidyIdle: Labels["tidyIdle"];
  verifiedNow: Labels["verifiedNow"];
  settle: (say: string | null) => undefined;
  bankName: (bankId: BankId) => string;
  labels: Labels;
  fullHint: Labels["fullHint"];
  fault: Flow["fault"];
  full: Labels["full"];
  raw: Labels["raw"];
  none: Labels["none"];
}

export const createLeverWork = ({
  specification,
  state,
  floatAt,
  palette,
  flow,
  told,
  tidyIdle,
  verifiedNow,
  settle,
  bankName,
  labels,
  fullHint,
  fault,
  full,
  raw,
  none,
}: LeverWorkContext) => {
  const lever = (index: number) => {
    const move = specification.moves[index];
    const before = state.core;
    const out = press(specification, before, index);
    const whenOk = (outcome: Outcome) => {
      const canTidyBuild = (bankId: BankId) => canTidy(specification[bankId].build, before.representatives[bankId]);
      const isTidied = move.operation === "ringkas" && !some(BANKS, canTidyBuild);
      Object.assign(state, { core: outcome.core, moves: state.moves + 1, flash: { bank: "both", tone: "good" } });
      const celebrateBankMove = (bankId: BankId) => {
        floatAt(bankId, move.sign, palette.sage);
        if (!isTidied) flow.rows()?.[bankId].hop();
      };
      BANKS.forEach(celebrateBankMove);
      const isUnlocked =
        specification.forget === "verify" && !verified(specification, before) && verified(specification, outcome.core);
      const isFresh = !told.has(index);
      told.add(index);
      const say = match(isTidied)
        .when(constant(isTidied), constant(tidyIdle))
        .when(constant(isUnlocked), constant(`${move.why} ${verifiedNow}`))
        .when(constant(isFresh), constant(move.why))
        .otherwise(constant(null));
      settle(say);
    };
    const whenFull = ({ bank, representative }: WhenFullInput) => {
      const cap = specification[bank].cap ?? 0;
      const variables = {
        bank: bankName(bank),
        rep: representativeText(labels, specification[bank].build, representative, false),
        load: loadOf(specification[bank].build, representative),
        cap,
      };
      const hint = specification.moves.some(isRingkas) ? ` ${fullHint}` : "";
      fault("desync", fill(full, variables) + hint, bank);
    };
    const whenRaw = ({ bank }: WhenRawInput) =>
      fault("desync", fill(raw, { bank: bankName(bank), n: countPempek(specification) }), bank);
    const whenNone = ({ bank }: WhenRawInput) => fault("desync", fill(none, { bank: bankName(bank) }), bank);
    match(out)
      .with({ kind: "ok" }, whenOk)
      .with({ kind: "full" }, whenFull)
      .with({ kind: "raw" }, whenRaw)
      .with({ kind: "none" }, whenNone)
      .exhaustive();
  };

  return { lever };
};
