import { map } from "lodash-es";
import type { CauchySasandoConfiguration } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { CauchyBisectTable } from "./CauchyBisectTable";
import { fill } from "./inverse-math-text";
import { useCauchySasando } from "./use-cauchy-sasando";
import { cauchy } from "./CauchyLabs.styles";

export const CAUCHY_SASANDO_3D_CARD = {
  goldStep: { className: cauchy.step({ tone: "gold" }) },
  trailingIcon: { className: "ml-1 inline h-3.5 w-3.5" },
  firstSwatch: { className: cauchy.swatch({ kind: "f" }) },
  secondSwatch: { className: cauchy.swatch({ kind: "g" }) },
  ceilingSwatch: { className: cauchy.swatch({ kind: "a" }) },
  leastUpperBoundSwatch: { className: cauchy.swatch({ kind: "lub" }) },
  okVerdict: { className: cauchy.verdict({ ok: true, className: "space-y-2" }) },
} as const;

interface SasandoReadoutProps {
  readonly state: ReturnType<typeof useCauchySasando>;
  readonly configuration: CauchySasandoConfiguration;
  readonly isAtEnd: boolean;
  readonly mark: string;
}

const renderVerdictItem = (line: string) => <RichLine key={line} text={line} />;

/** What each halving found, down to the least upper bound. */
export function SasandoReadout({ state, configuration, isAtEnd, mark }: SasandoReadoutProps) {
  const pickedNote = state.picked ? (
    <RichLine
      className={CAUCHY_SASANDO_3D_CARD.goldStep.className}
      text={fill(configuration.picks[state.picked], state.slots)}
    />
  ) : null;
  const stepClassName = cauchy.step({ tone: state.halvingCount === 0 ? "plain" : "ok" });
  const gapNote =
    state.halvingCount > 0 ? (
      <span className={cauchy.why()}>
        <RichMathText text={fill(configuration.gapLine, state.slots)} />
      </span>
    ) : null;
  const endNote = isAtEnd ? (
    <RichLine className={CAUCHY_SASANDO_3D_CARD.goldStep.className} text={fill(configuration.endLine, state.slots)} />
  ) : null;
  const verdictItems = map(configuration.verdictLines, renderVerdictItem);
  return (
    <div className={cauchy.panel()}>
      <RichLine className={cauchy.note()} text={state.set.note} />
      {pickedNote}
      <p className={stepClassName}>
        <RichMathText text={fill(state.moveLine, state.previousSlots)} />
        {gapNote}
      </p>
      {endNote}
      <CauchyBisectTable configuration={configuration} rows={state.rows} stepNumber={state.halvingCount} mark={mark} />
      <div {...CAUCHY_SASANDO_3D_CARD.okVerdict}>{verdictItems}</div>
    </div>
  );
}
