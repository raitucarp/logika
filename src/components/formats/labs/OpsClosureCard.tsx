"use client";

import React, { useMemo, useState } from "react";
import { find, isEmpty, map, reject } from "lodash-es";
import type { OpsClosureConfig, OpsMember, OpsRelationNames } from "@/data/schema/operations-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PropArrowGraph } from "./PropArrowGraph";
import { OpsClosureSteps } from "./OpsClosureSteps";
import { OpsClosurePull } from "./OpsClosurePull";
import { brokenChain, closureFocus, powerSteps, pullVerdict, stopStep } from "./ops-closure-math";
import { identity, pairsTex, samePair, toPairs, union, type Pair } from "./ops-relation-math";
import { usePropRelation } from "./use-prop-relation";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface OpsClosureCardProps {
  config: OpsClosureConfig;
  members: OpsMember[];
  names: OpsRelationNames;
  copy: PropertiesGraphCopy;
}

/** Lab 2: R, R | R, R | R | R, … poured into one union until it stops growing; that union is R⁺. */
export function OpsClosureCard({ config, members, names, copy }: OpsClosureCardProps) {
  const domain = useMemo(() => map(members, "id"), [members]);
  const first = config.presets[0];
  const { rel, selected, clickNode, replace } = usePropRelation(domain, toPairs(first?.arrows ?? []));
  const [presetId, setPresetId] = useState<string | null>(first?.id ?? null);
  const [shown, setShown] = useState(1);
  const [pulled, setPulled] = useState<Pair | null>(null);
  const [star, setStar] = useState(false);

  const steps = useMemo(() => powerSteps(domain, rel), [domain, rel]);
  const visible = steps.slice(0, shown);
  const current = visible[visible.length - 1];
  const stopped = stopStep(steps, shown);
  const closure = current.union;
  const verdict = stopped && pulled ? pullVerdict(domain, rel, closure, pulled) : null;
  const drawn = verdict?.kind === "breaks" ? reject(closure, (p) => samePair(p, verdict.pair)) : closure;
  const shownRel = stopped && star ? union(domain, drawn, identity(domain)) : drawn;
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

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => loadPreset(p.id)} className={lab.toggle({ active: presetId === p.id, shape: "pill" })}>
            {p.label}
          </button>
        ))}
      </div>
      {preset && <p className={prop.note()}><RichMathText text={preset.note} /></p>}

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={prop.graphFrame()}>
            <PropArrowGraph stalls={members} rel={shownRel} selected={selected} focus={focus} onNodeClick={draw} />
            <p className={prop.graphHint()}>
              {selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint}
            </p>
            <div className={prop.relationBox()}>
              <MathTex tex={`${names.first} = ${pairsTex(rel)}`} />
            </div>
          </div>
          <div className={prop.row()}>
            <button type="button" disabled={Boolean(stopped)} onClick={() => setShown(Math.min(steps.length, shown + 1))} className={lab.toggle({ active: !stopped, shape: "pill" })}>
              <RichMathText text={config.nextLabel} />
            </button>
            <button type="button" onClick={restart} className={lab.toggle({ shape: "pill", outlined: true })}>
              {config.resetLabel}
            </button>
          </div>
          {stopped && !isEmpty(closure) && (
            <OpsClosurePull config={config} rel={rel} closure={closure} pulled={pulled} verdict={verdict} star={star} onPull={setPulled} onStar={() => setStar(!star)} />
          )}
        </div>
        <OpsClosureSteps config={config} name={names.first} steps={visible} stopped={stopped} broken={brokenChain(domain, closure)} />
      </div>
    </section>
  );
}
