"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { SbnNames, SbnPlannerConfig, SbnRuleOption } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { SbnCrossingStrip } from "./SbnCrossingStrip";
import { SbnPlannerReadout } from "./SbnPlannerReadout";
import { fill } from "./inv-math";
import { useSbnPlanner, type SbnDirection } from "./use-sbn-planner";
import { lab } from "./lab.styles";
import { sbn } from "./SchroderLabs.styles";

/** A row of chips for the berthings one way; for small fleets the hand-edited plan shows as its own chip. */
function RuleChips({ label, options, picked, isCustom, customLabel, onPick }: { readonly label: string; readonly options: SbnRuleOption[]; readonly picked: string; readonly isCustom: boolean; readonly customLabel: string; readonly onPick: (id: string) => void }) {
  const optionButtons = map(options, ({ id, label }) => {
    const pickOption = () => onPick(id);
    return (
      <button key={id} type="button" onClick={pickOption} className={lab.toggle({ active: !isCustom && id === picked, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const customTag = isCustom ? <span className={lab.toggle({ active: true, outlined: true, className: "cursor-default" })}>{customLabel}</span> : null;
  return (
    <div className={sbn.row()}>
      <span className={lab.label()}><RichMathText text={label} /></span>
      {optionButtons}
      {customTag}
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
  const slots = { A: pair.ternateTex, B: pair.tidoreTex };
  const strip = (dir: SbnDirection) => ({
    isEndless: dir === "forth" ? pair.tidore.kind !== "finite" : pair.ternate.kind !== "finite",
    moreMark: names.moreMark,
    emptyMark: config.emptyMark,
    beyondMark: config.beyondMark,
    onBoat: isSmall ? (i: number) => plan.edit(dir, i) : undefined,
  });

  const pairButtons = map(names.pairs, ({ id, label }) => {
    const chooseThisPair = () => plan.choosePair(id);
    return (
      <button key={id} type="button" onClick={chooseThisPair} className={lab.toggle({ active: id === pair.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const chooseForth = (id: string) => plan.choose("forth", id);
  const chooseBack = (id: string) => plan.choose("back", id);
  const editRow = isSmall ? (
    <div className={sbn.row()}>
      <span className={lab.label()}>{config.editHint}</span>
      <button type="button" onClick={plan.reset} className={lab.toggle({ outlined: true })}>
        <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
      </button>
    </div>
  ) : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={sbn.row()}>
        <span className={lab.label()}>{config.pairsLabel}</span>
        {pairButtons}
      </div>
      <p className={sbn.note()}><RichMathText text={pair.note} /></p>

      <div className="space-y-2">
        <RuleChips label={fill(config.forthLabel, slots)} options={pair.forth} picked={plan.fOpt.id} isCustom={plan.isForthEdited} customLabel={config.customLabel} onPick={chooseForth} />
        <RuleChips label={fill(config.backLabel, slots)} options={pair.back} picked={plan.gOpt.id} isCustom={plan.isBackEdited} customLabel={config.customLabel} onPick={chooseBack} />
        {editRow}
      </div>

      <div className={sbn.layout()}>
        <div className="min-w-0 space-y-3">
          <SbnCrossingStrip view={plan.fView} side="ternate" caption={<RichMathText text={fill(config.ternateRow, { set: pair.ternateTex })} />} {...strip("forth")} />
          <SbnCrossingStrip view={plan.gView} side="tidore" caption={<RichMathText text={fill(config.tidoreRow, { set: pair.tidoreTex })} />} {...strip("back")} />
        </div>
        <SbnPlannerReadout config={config} names={names} pair={pair} fOpt={plan.fOpt} gOpt={plan.gOpt} fView={plan.fView} gView={plan.gView} isSmall={isSmall} />
      </div>
    </section>
  );
}
