"use client";

import React, { useMemo, useState } from "react";
import { find, isEmpty, map, reject } from "lodash-es";
import type { OpsClosureConfig, OpsMember, OpsRelationNames } from "@/data/schema/operations-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PropArrowGraph } from "./PropArrowGraph";
import { OpsClosureSteps } from "./OpsClosureSteps";
import { OpsClosurePull } from "./OpsClosurePull";
import { brokenChain, closureFocus, powerSteps, pullVerdict, stopStep } from "./ops-closure-math";
import { identity, pairsTex, samePair, toPairs, union, type Pair } from "./ops-relation-math";
import { usePropRelation } from "./use-prop-relation";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface OpsClosureCardProps {
  readonly config: OpsClosureConfig;
  readonly members: OpsMember[];
  readonly names: OpsRelationNames;
  readonly copy: PropertiesGraphCopy;
}

/** Lab 2: R, R | R, R | R | R, … poured into one union until it stops growing; that union is R⁺. */
export function OpsClosureCard({ config, members, names, copy }: OpsClosureCardProps) {
  const domain = useMemo(() => map(members, "id"), [members]);
  const first = config.presets[0];
  const { rel, selected, clickNode, replace } = usePropRelation(domain, toPairs(first?.arrows ?? []));
  const [presetId, setPresetId] = useState<string | null>(first?.id ?? null);
  const [shown, setShown] = useState(1);
  const [pulled, setPulled] = useState<Pair | null>(null);
  const [isStar, setStar] = useState(false);

  const steps = useMemo(() => powerSteps(domain, rel), [domain, rel]);
  const visible = steps.slice(0, shown);
  const current = visible[visible.length - 1];
  const stopped = stopStep(steps, shown);
  const closure = current.union;
  const verdict = stopped && pulled ? pullVerdict(domain, rel, closure, pulled) : null;
  const drawn = verdict?.kind === "breaks" ? reject(closure, (p) => samePair(p, verdict.pair)) : closure;
  const shownRel = stopped && isStar ? union(domain, drawn, identity(domain)) : drawn;
  const focus = closureFocus(verdict, Boolean(stopped), current);
  const preset = find(config.presets, { id: presetId ?? "" });
  const selectedName = find(members, { id: selected ?? "" })?.name;

  const restart = () => {
    setShown(1);
    setPulled(null);
    setStar(false);
  };
  const loadPreset = (id: string) => {
    const next = find(config.presets, { id });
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

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  const showNextStep = () => setShown(Math.min(steps.length, shown + 1));
  const toggleStar = () => setStar(!isStar);
  const pullPanel =
    stopped && !isEmpty(closure) ? (
      <OpsClosurePull
        config={config}
        rel={rel}
        closure={closure}
        pulled={pulled}
        verdict={verdict}
        isStar={isStar}
        onPull={setPulled}
        onStar={toggleStar}
      />
    ) : null;
  const relationTex = `${names.first} = ${pairsTex(rel)}`;
  const nextButtonClassName = lab.toggle({ active: !stopped, shape: "pill" });
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LabelledRow className={prop.row()} label={config.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={prop.graphFrame()}>
            <PropArrowGraph stalls={members} rel={shownRel} selected={selected} focus={focus} onNodeClick={draw} />
            <p className={prop.graphHint()}>{graphHint}</p>
            <FormulaBox className={prop.relationBox()} tex={relationTex} />
          </div>
          <div className={prop.row()}>
            <button type={BUTTON_TYPE} disabled={Boolean(stopped)} onClick={showNextStep} className={nextButtonClassName}>
              <RichMathText text={config.nextLabel} />
            </button>
            <button type={BUTTON_TYPE} onClick={restart} className={LAB_BUTTONS.outlined}>
              {config.resetLabel}
            </button>
          </div>
          {pullPanel}
        </div>
        <OpsClosureSteps config={config} name={names.first} steps={visible} stopped={stopped} broken={brokenChain(domain, closure)} />
      </div>
    </LabCard>
  );
}
