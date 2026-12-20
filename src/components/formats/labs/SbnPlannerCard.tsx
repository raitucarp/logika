"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { SbnNames, SbnPlannerConfig, SbnPairPreset } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { SbnCrossingStrip } from "./SbnCrossingStrip";
import { SbnPlannerReadout } from "./SbnPlannerReadout";
import { fill } from "./inv-math";
import { useSbnPlanner, type SbnDirection } from "./use-sbn-planner";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { sbn } from "./SchroderLabs.styles";
import { RuleChips } from "./SbnPlannerCard-parts";

const SBN_PLANNER_CARD = {
  strips: { className: "min-w-0 space-y-3" },
  ternateStrip: { side: "ternate" },
  tidoreStrip: { side: "tidore" },
} as const;

interface CrossingStripsProps {
  readonly pair: SbnPairPreset;
  readonly names: SbnNames;
  readonly config: SbnPlannerConfig;
  readonly isSmall: boolean;
  readonly plan: ReturnType<typeof useSbnPlanner>;
}

/** Both routes, each in its own strip. */
function CrossingStrips({ pair, names, config, isSmall, plan }: CrossingStripsProps) {
  const strip = (dir: SbnDirection) => ({
    isEndless: dir === "forth" ? pair.tidore.kind !== "finite" : pair.ternate.kind !== "finite",
    moreMark: names.moreMark,
    emptyMark: config.emptyMark,
    beyondMark: config.beyondMark,
    onBoat: isSmall ? (i: number) => plan.edit(dir, i) : undefined,
  });
  const forthStrip = strip("forth");
  const backStrip = strip("back");
  return (
    <div {...SBN_PLANNER_CARD.strips}>
      <SbnCrossingStrip
        view={plan.fView}
        {...SBN_PLANNER_CARD.ternateStrip}
        caption={<RichMathText text={fill(config.ternateRow, { set: pair.ternateTex })} />}
        {...forthStrip}
      />
      <SbnCrossingStrip
        view={plan.gView}
        {...SBN_PLANNER_CARD.tidoreStrip}
        caption={<RichMathText text={fill(config.tidoreRow, { set: pair.tidoreTex })} />}
        {...backStrip}
      />
    </div>
  );
}

interface RulePickersProps {
  readonly pair: SbnPairPreset;
  readonly plan: ReturnType<typeof useSbnPlanner>;
  readonly isSmall: boolean;
  readonly config: SbnPlannerConfig;
}

/** The rule for each direction, and a way to undo the edits. */
function RulePickers({ pair, plan, isSmall, config }: RulePickersProps) {
  const slots = { A: pair.ternateTex, B: pair.tidoreTex };
  const chooseForth = (id: string) => plan.choose("forth", id);
  const chooseBack = (id: string) => plan.choose("back", id);
  const editRow = isSmall ? (
    <LabelledRow className={sbn.row()} label={config.editHint}>
      <LabAction icon={RotateCcw} label={config.resetLabel} onClick={plan.reset} />
    </LabelledRow>
  ) : null;
  return (
    <div className={LAB_STACKS.regular}>
      <RuleChips
        label={fill(config.forthLabel, slots)}
        options={pair.forth}
        picked={plan.fOpt.id}
        isCustom={plan.isForthEdited}
        customLabel={config.customLabel}
        onPick={chooseForth}
      />
      <RuleChips
        label={fill(config.backLabel, slots)}
        options={pair.back}
        picked={plan.gOpt.id}
        isCustom={plan.isBackEdited}
        customLabel={config.customLabel}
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
export function SbnPlannerCard({ config, names }: { readonly config: SbnPlannerConfig; readonly names: SbnNames }) {
  const plan = useSbnPlanner(config, names);
  const { pair, isSmall } = plan;

  const pairButtons = map(names.pairs, ({ id, label }) => {
    const chooseThisPair = () => plan.choosePair(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPair} className={lab.toggle({ active: id === pair.id })}>
        <RichMathText text={label} />
      </button>
    );
  });

  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={sbn.row()} label={config.pairsLabel}>
        {pairButtons}
      </LabelledRow>
      <RichLine className={sbn.note()} text={pair.note} />

      <RulePickers pair={pair} plan={plan} isSmall={isSmall} config={config} />

      <div className={sbn.layout()}>
        <CrossingStrips pair={pair} names={names} config={config} isSmall={isSmall} plan={plan} />
        <SbnPlannerReadout
          config={config}
          names={names}
          pair={pair}
          fOpt={plan.fOpt}
          gOpt={plan.gOpt}
          fView={plan.fView}
          gView={plan.gView}
          isSmall={isSmall}
        />
      </div>
    </LabCard>
  );
}
