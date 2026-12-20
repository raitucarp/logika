import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { Ledger } from "./lontara-ledger-parts";

const LONTARA_LEDGER_STEPS = {
  signsAlone: { signs: 4, slips: 0 },
  slipsAlone: { signs: 0, slips: 5 },
  spelled: { signs: 4, slips: 5, forth: [0, 1, 2, 3] },
  spelledBack: { signs: 4, slips: 5, forth: [0, 1, 2, 3], back: [0, 1, 2, 3, 2], fallback: 4 },
  roughTable: { signs: 4, slips: 2, forth: [0, 0, 1, 1], back: [0, 2], lost: [1, 3] },
  fullDictionary: { signs: 4, slips: 4, forth: [0, 1, 2, 3], back: [0, 1, 2, 3] },
} as const;

const whenOne = () => <Ledger {...LONTARA_LEDGER_STEPS.signsAlone} />;
const whenTwo = () => <Ledger {...LONTARA_LEDGER_STEPS.slipsAlone} />;
const whenThree = () => <Ledger {...LONTARA_LEDGER_STEPS.spelled} />;
const whenFour = () => <Ledger {...LONTARA_LEDGER_STEPS.spelledBack} />;
const whenFive = () => <Ledger {...LONTARA_LEDGER_STEPS.roughTable} />;
const otherwiseFullDictionary = () => <Ledger {...LONTARA_LEDGER_STEPS.fullDictionary} />;

/**
 * Steps follow the story: KA, NGKA, PA, MPA on their leaf (A); the letter's spellings with "fa" (E); t, injective;
 * the way back g with "fa" sent to the default PA; the sailors' rough table s with a right inverse h; the full dictionary.
 */
export function LontaraLedgerDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseFullDictionary);
}
