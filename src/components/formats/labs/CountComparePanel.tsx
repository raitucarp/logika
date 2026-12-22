"use client";

import { PiArrowsLeftRightBold, PiEraserBold } from "react-icons/pi";
import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CountCompareConfiguration } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CountArrowSvg } from "./CountArrowSvg";
import { fill } from "./inverse-math-text";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { count } from "./CantorLabs.styles";
import type { CountPairPreset } from "@/data/schema/cantor-lab-bench";
import type { ArrowBoardProps, Bench, CountComparePanelProps } from "./count-compare-panel-types";

/** The verdict of the drawn arrows (finite sets), as the lines to show and whether they prove A ⪯ B. */
function verdictLines(configuration: CountCompareConfiguration, bench: Bench) {
  const { report, verdict, crowded } = bench.report;
  const sizes = { a: bench.first.length, b: bench.second.length };
  const whenTooMany = () => ({ ok: false, lines: [fill(configuration.tooManyLine, sizes)] });
  const whenMany = () => ({ ok: false, lines: [fill(configuration.manyLine, { who: join(report.many, ", ") })] });
  const whenMissingArrows = () => ({
    ok: false,
    lines: [fill(configuration.missingLine, { who: join(report.missing, ", ") })],
  });
  const whenCrowded = () => ({ ok: false, lines: [fill(configuration.crowdedLine, { who: join(crowded, ", ") })] });
  const whenEqual = () => ({ ok: true, lines: [configuration.injectionLine, fill(configuration.equalLine, sizes)] });
  const whenSmaller = () => ({
    ok: true,
    lines: [configuration.injectionLine, fill(configuration.smallerLine, sizes)],
  });
  return match(verdict)
    .with("tooMany", whenTooMany)
    .with("many", whenMany)
    .with("missing", whenMissingArrows)
    .with("crowded", whenCrowded)
    .with("equal", whenEqual)
    .with("smaller", whenSmaller)
    .exhaustive();
}

const COUNT_COMPARE_PANEL = {
  goldStep: { className: count.step({ tone: "gold" }) },
  okVerdict: { className: count.verdict({ ok: true }) },
} as const;

/** The two sets and the arrows drawn between them. */
function ArrowBoard({ state, preset, isFixed, configuration, bench }: ArrowBoardProps) {
  const firstSetLabel = (state.isSwapped ? preset?.secondSetLabel : preset?.firstSetLabel) ?? "";
  const secondSetLabel = (state.isSwapped ? preset?.firstSetLabel : preset?.secondSetLabel) ?? "";
  const pickHint = !isFixed ? <p className={LAB_LOOKS.centredLabel}>{configuration.pickHint}</p> : null;
  return (
    <div className={count.panel()}>
      <CountArrowSvg
        firstSet={bench.first}
        secondSet={bench.second}
        arrows={state.arrows}
        firstSetLabel={firstSetLabel}
        secondSetLabel={secondSetLabel}
        many={bench.report.report.many}
        crowded={bench.report.crowded}
        reached={bench.report.report.range}
        picked={state.picked}
        isFixed={isFixed}
        onPickFirst={bench.pickFirst}
        onPickSecond={bench.pickSecond}
      />
      {pickHint}
    </div>
  );
}

/**
 * Babe Sanip's comparing bench: pick a member of A, then a member of B, to draw an arrow. An injection shows
 * A ⪯ B; swapping the sets tests whether ⪯ turns round; infinite sets come with fixed arrows and a told verdict.
 */
export function CountComparePanel({ configuration, bench }: CountComparePanelProps) {
  const { preset, state, isFixed } = bench;
  const told = preset?.infinite;
  const said = verdictLines(configuration, bench);
  const renderPresetButton = ({ id, label }: CountPairPreset) => {
    const choosePreset = () => bench.choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: preset?.id === id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const renderLine = (line: string, index: number) => {
    const lineClassName = index === 0 ? count.step({ tone: said.ok ? "ok" : "warn" }) : count.verdict({ ok: said.ok });
    return <RichLine key={index} className={lineClassName} text={line} />;
  };

  const verdictBody = told ? (
    <>
      <RichLine className={COUNT_COMPARE_PANEL.goldStep.className} text={told.rule} />
      <RichLine className={COUNT_COMPARE_PANEL.okVerdict.className} text={told.verdict} />
      <RichLine className={count.note()} text={told.note} />
    </>
  ) : (
    map(said.lines, renderLine)
  );
  const swapButtonClassName = lab.toggle({ active: state.isSwapped, outlined: true });
  return (
    <div className={count.panel()}>
      <RichLine className={lab.label()} text={configuration.hint} />
      <LabelledRow className={count.row()} label={configuration.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      <div className={count.row()}>
        <LabAction
          icon={PiArrowsLeftRightBold}
          label={configuration.swapLabel}
          onClick={bench.swap}
          disabled={isFixed}
          className={swapButtonClassName}
        />
        <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={bench.clear} disabled={isFixed} />
      </div>
      <div className={count.layout()}>
        <ArrowBoard state={state} preset={preset} isFixed={isFixed} configuration={configuration} bench={bench} />
        <div className={count.panel()}>
          {verdictBody}
          <RichLine className={count.note()} text={configuration.propertiesNote} />
        </div>
      </div>
    </div>
  );
}
