import { filter } from "lodash-es";
import { match } from "ts-pattern";
import { canonical, holdsNat, valueOf, type BuildOperation } from "./builds";
import { type Rational } from "./numbers";
import type { BankId, MoveSpecification, Representative, Specification } from "./types";

interface WhenPempekInput {
  pempekCount: number;
}

interface WhenOperationAddInput {
  by: [number, number];
}

/**
 * Pure rules of the twin rafts. One lever drives both banks: each builder
 * carries it out on its own record. A lever is refused as a whole (a desync)
 * when one raft would sink under its load or when a natural number is handed
 * to a bank that has no natural numbers in it (it must be translated to
 * [n, 0] first). In the number-only view nobody looks at the records any
 * more: no loads, no translations, only the numbers.
 */
export const BANKS: BankId[] = ["ilir", "ulu"];

export interface Core {
  readonly representatives: Record<BankId, Representative>;
  /** The number-only view ("forgetting the builds"). */
  readonly isPlain: boolean;
  /** The waiting pempek has been translated for the banks without ℕ. */
  readonly isTranslated: boolean;
  /** Levers already used in the built view (sorted). */
  readonly used: number[];
}

export function initialCore(specification: Specification): Core {
  const start = (bankId: BankId): Representative =>
    specification[bankId].start ?? canonical(specification[bankId].build, specification.start);
  return { representatives: { ilir: start("ilir"), ulu: start("ulu") }, isPlain: false, isTranslated: false, used: [] };
}

/** The number both rafts float at (read from Ilir: they always agree). */
export const valueNow = ({ ilir }: Specification, { representatives }: Core): Rational =>
  valueOf(ilir.build, representatives.ilir);

export const operationOf = (move: MoveSpecification) => {
  const whenPempek = ({ pempekCount }: WhenPempekInput): BuildOperation => ({ operation: "add", by: [pempekCount, 1] });
  const whenOperationAdd = ({ by }: WhenOperationAddInput): BuildOperation => ({ operation: "add", by });
  const whenMultiplied = ({ by }: WhenOperationAddInput): BuildOperation => ({ operation: "mul", by });
  const whenNegated = (): BuildOperation => ({ operation: "neg" });
  const whenRingkas = (): BuildOperation => ({ operation: "ringkas" });
  return match(move)
    .returnType<BuildOperation>()
    .with({ operation: "pempek" }, whenPempek)
    .with({ operation: "add" }, whenOperationAdd)
    .with({ operation: "mul" }, whenMultiplied)
    .with({ operation: "neg" }, whenNegated)
    .with({ operation: "ringkas" }, whenRingkas)
    .exhaustive();
};

/** Banks that need the pempek translated before they can take it. */
export const needsTranslation = (specification: Specification) => {
  const cannotHoldNaturals = (bankId: BankId) => !holdsNat(specification[bankId].build);
  return filter(BANKS, cannotHoldNaturals);
};
