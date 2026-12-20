"use client";

import { useMemo, useState } from "react";
import { find, isEmpty, map, reject } from "lodash-es";
import type { OperationsClosurePreset } from "@/data/schema/operations-lab";
import type { PropertiesArrow } from "@/data/schema/properties-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PropArrowGraph } from "./PropArrowGraph";
import { OperationsClosureSteps } from "./OperationsClosureSteps";
import { OperationsClosurePull } from "./OperationsClosurePull";
import { brokenChain, closureFocus, powerSteps, pullVerdict, stopStep } from "./operations-closure-math";
import { identity, pairsTex, samePair, toPairs, union, type Pair } from "./operations-relation-math";
import { usePropRelation } from "./use-prop-relation";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import type { OperationsClosureCardProps } from "./operations-closure-card-types";

/** Lab 2: R, R | R, R | R | R, … poured into one union until it stops growing; that union is R⁺. */
export function OperationsClosureCard({ configuration, members, names, copy }: OperationsClosureCardProps) {
  const domain = useMemo(() => map(members, "id"), [members]);
  const first = configuration.presets[0];
  const { relation, selected, clickNode, replace } = usePropRelation(domain, toPairs(first?.arrows ?? []));
  const [presetId, setPresetId] = useState<string | null>(first?.id ?? null);
  const [shown, setShown] = useState(1);
  const [pulled, setPulled] = useState<Pair | null>(null);
  const [isStar, setStar] = useState(false);

  const steps = useMemo(() => powerSteps(domain, relation), [domain, relation]);
  const visible = steps.slice(0, shown);
  const current = visible[visible.length - 1];
  const stopped = stopStep(steps, shown);
  const closure = current.union;
  const verdict = stopped && pulled ? pullVerdict(domain, relation, closure, pulled) : null;
  const breakingArrow = verdict?.kind === "breaks" ? verdict.pair : null;
  const isBreakingArrow = (arrow: PropertiesArrow) => breakingArrow !== null && samePair(arrow, breakingArrow);
  const drawn = breakingArrow ? reject(closure, isBreakingArrow) : closure;
  const shownRelation = stopped && isStar ? union(domain, drawn, identity(domain)) : drawn;
  const focus = closureFocus(verdict, Boolean(stopped), current);
  const preset = find(configuration.presets, { id: presetId ?? "" });
  const selectedName = find(members, { id: selected ?? "" })?.name;

  const restart = () => {
    setShown(1);
    setPulled(null);
    setStar(false);
  };
  const loadPreset = (id: string) => {
    const next = find(configuration.presets, { id });
    if (!next) return;
    setPresetId(id);
    replace(toPairs(next.arrows));
    restart();
  };
  const draw = (id: string) => {
    if (clickNode(id) === null) return;
    setPresetId(null);
    restart();
  };
  const renderPresetButton = ({ id, label }: OperationsClosurePreset) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  const showNextStep = () => setShown(Math.min(steps.length, shown + 1));
  const toggleStar = () => setStar(!isStar);
  const pullPanel =
    stopped && !isEmpty(closure) ? (
      <OperationsClosurePull
        configuration={configuration}
        relation={relation}
        closure={closure}
        pulled={pulled}
        verdict={verdict}
        isStar={isStar}
        onPull={setPulled}
        onStar={toggleStar}
      />
    ) : null;
  const relationTex = `${names.first} = ${pairsTex(relation)}`;
  const nextButtonClassName = lab.toggle({ active: !stopped, shape: "pill" });
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={prop.graphFrame()}>
            <PropArrowGraph
              stalls={members}
              relation={shownRelation}
              selected={selected}
              focus={focus}
              onNodeClick={draw}
            />
            <p className={prop.graphHint()}>{graphHint}</p>
            <FormulaBox className={prop.relationBox()} tex={relationTex} />
          </div>
          <div className={prop.row()}>
            <button
              type={BUTTON_TYPE}
              disabled={Boolean(stopped)}
              onClick={showNextStep}
              className={nextButtonClassName}
            >
              <RichMathText text={configuration.nextLabel} />
            </button>
            <button type={BUTTON_TYPE} onClick={restart} className={LAB_BUTTONS.outlined}>
              {configuration.resetLabel}
            </button>
          </div>
          {pullPanel}
        </div>
        <OperationsClosureSteps
          configuration={configuration}
          name={names.first}
          steps={visible}
          stopped={stopped}
          broken={brokenChain(domain, closure)}
        />
      </div>
    </LabCard>
  );
}
