"use client";

import { PiArrowCounterClockwiseBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { SchroederBernsteinPairPreset } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { SchroederBernsteinCrossingStrip } from "./SchroederBernsteinCrossingStrip";
import { SchroederBernsteinPlannerReadout } from "./SchroederBernsteinPlannerReadout";
import { fill } from "./inverse-math-text";
import { useSchroederBernsteinPlanner, type SchroederBernsteinDirection } from "./use-schroeder-bernstein-planner";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { schroederBernstein } from "./SchroderLabs.styles";
import { RuleChips } from "./SchroederBernsteinPlannerCard-parts";
import type {
  CrossingStripsProps,
  RulePickersProps,
  SchroederBernsteinPlannerCardProps,
} from "./schroeder-bernstein-planner-card-types";

const SCHROEDER_BERNSTEIN_PLANNER_CARD = {
  strips: { className: "min-w-0 space-y-3" },
  ternateStrip: { side: "ternate" },
  tidoreStrip: { side: "tidore" },
} as const;

/** Both routes, each in its own strip. */
function CrossingStrips({ pair, names, configuration, isSmall, plan }: CrossingStripsProps) {
  const strip = (direction: SchroederBernsteinDirection) => ({
    isEndless: direction === "forth" ? pair.tidore.kind !== "finite" : pair.ternate.kind !== "finite",
    moreMark: names.moreMark,
    emptyMark: configuration.emptyMark,
    beyondMark: configuration.beyondMark,
    onBoat: isSmall ? (index: number) => plan.edit(direction, index) : undefined,
  });
  const forthStrip = strip("forth");
  const backStrip = strip("back");
  return (
    <div {...SCHROEDER_BERNSTEIN_PLANNER_CARD.strips}>
      <SchroederBernsteinCrossingStrip
        view={plan.forthView}
        {...SCHROEDER_BERNSTEIN_PLANNER_CARD.ternateStrip}
        caption={<RichMathText text={fill(configuration.ternateRow, { set: pair.ternateTex })} />}
        {...forthStrip}
      />
      <SchroederBernsteinCrossingStrip
        view={plan.backView}
        {...SCHROEDER_BERNSTEIN_PLANNER_CARD.tidoreStrip}
        caption={<RichMathText text={fill(configuration.tidoreRow, { set: pair.tidoreTex })} />}
        {...backStrip}
      />
    </div>
  );
}

/** The rule for each direction, and a way to undo the edits. */
function RulePickers({ pair, plan, isSmall, configuration }: RulePickersProps) {
  const slots = { A: pair.ternateTex, B: pair.tidoreTex };
  const chooseForth = (id: string) => plan.choose("forth", id);
  const chooseBack = (id: string) => plan.choose("back", id);
  const editRow = isSmall ? (
    <LabelledRow className={schroederBernstein.row()} label={configuration.editHint}>
      <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={plan.reset} />
    </LabelledRow>
  ) : null;
  return (
    <div className={LAB_STACKS.regular}>
      <RuleChips
        label={fill(configuration.forthLabel, slots)}
        options={pair.forth}
        picked={plan.forthOption.id}
        isCustom={plan.isForthEdited}
        customLabel={configuration.customLabel}
        onPick={chooseForth}
      />
      <RuleChips
        label={fill(configuration.backLabel, slots)}
        options={pair.back}
        picked={plan.backOption.id}
        isCustom={plan.isBackEdited}
        customLabel={configuration.customLabel}
        onPick={chooseBack}
      />
      {editRow}
    </div>
  );
}

/**
 * Lab 1 · the two-way berth planner. Kapita Hamid berths Ternate's fleet at Tidore (f), Nona Ade berths Tidore's
 * fleet at Ternate (g); the planner checks each is one-to-one, shows the empty berths on both sides, and states
 * A ≈ B by Schröder–Bernstein when both are. Small fleets are also counted, as a check.
 */
export function SchroederBernsteinPlannerCard({ configuration, names }: SchroederBernsteinPlannerCardProps) {
  const plan = useSchroederBernsteinPlanner(configuration, names);
  const { pair, isSmall } = plan;
  const renderPairButton = ({ id, label }: SchroederBernsteinPairPreset) => {
    const chooseThisPair = () => plan.choosePair(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPair} className={lab.toggle({ active: id === pair.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const pairButtons = map(names.pairs, renderPairButton);

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <LabelledRow className={schroederBernstein.row()} label={configuration.pairsLabel}>
        {pairButtons}
      </LabelledRow>
      <RichLine className={schroederBernstein.note()} text={pair.note} />

      <RulePickers pair={pair} plan={plan} isSmall={isSmall} configuration={configuration} />

      <div className={schroederBernstein.layout()}>
        <CrossingStrips pair={pair} names={names} configuration={configuration} isSmall={isSmall} plan={plan} />
        <SchroederBernsteinPlannerReadout
          configuration={configuration}
          names={names}
          pair={pair}
          forwardOption={plan.forthOption}
          backwardOption={plan.backOption}
          forwardView={plan.forthView}
          backwardView={plan.backView}
          isSmall={isSmall}
        />
      </div>
    </LabCard>
  );
}
