"use client";

import React, { useMemo, useState } from "react";
import { find, map, xor } from "lodash-es";
import type { OpsBenchConfig, OpsMember, OpsOperationId, OpsRelationNames } from "@/data/schema/operations-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PropArrowGraph } from "./PropArrowGraph";
import { OpsOperationPicker } from "./OpsOperationPicker";
import { OpsBenchResult } from "./OpsBenchResult";
import { benchOutcome } from "./ops-bench-outcome";
import { pairsTex, sortMembers, toPairs } from "./ops-relation-math";
import { usePropRelation } from "./use-prop-relation";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface OpsBenchCardProps {
  readonly config: OpsBenchConfig;
  readonly members: OpsMember[];
  readonly names: OpsRelationNames;
  readonly copy: PropertiesGraphCopy;
}

type Editing = "r" | "s";

/** Lab 1: draw R and S, then convert, restrict, apply or compose them and see which arrows made each output. */
export function OpsBenchCard({ config, members, names, copy }: OpsBenchCardProps) {
  const domain = useMemo(() => map(members, "id"), [members]);
  const first = config.presets[0];
  const r = usePropRelation(domain, toPairs(first?.r ?? []));
  const s = usePropRelation(domain, toPairs(first?.s ?? []));
  const [presetId, setPresetId] = useState<string | null>(first?.id ?? null);
  const [editing, setEditing] = useState<Editing>("r");
  const [opId, setOpId] = useState<OpsOperationId>(config.operations[0]?.id ?? "converse");
  const [b, setB] = useState<string[]>(config.startB);
  const [c, setC] = useState<string[]>(config.startC);

  const operation = find(config.operations, { id: opId }) ?? config.operations[0];
  const outcome = benchOutcome(operation.id, operation, { domain, r: r.rel, s: s.rel, b, c, setTex: { restrict: config.restrictSetTex, image: config.imageSetTex } });
  const preset = find(config.presets, { id: presetId ?? "" });
  const active = editing === "r" ? r : s;
  const selectedName = find(members, { id: active.selected ?? "" })?.name;

  const loadPreset = (id: string) => {
    const next = find(config.presets, { id });
    if (!next) return;
    setPresetId(id);
    r.replace(toPairs(next.r));
    s.replace(toPairs(next.s));
  };

  const draw = (id: string) => {
    if (active.clickNode(id) !== null) setPresetId(null);
  };

  const toggleIn = (list: string[], id: string) => sortMembers(domain, xor(list, [id]));

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => loadPreset(id);
    return (
      <button key={id} type="button" onClick={loadThisPreset} className={lab.toggle({ active: presetId === id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const clearActive = () => { setPresetId(null); active.replace([]); };
  const presetNote = preset ? <p className={prop.note()}><RichMathText text={preset.note} /></p> : null;
  const editTabs = map(["r", "s"] as const, (key) => {
    const chooseEditing = () => setEditing(key);
    const editLabel = key === "r" ? config.editRLabel : config.editSLabel;
    return (
      <button key={key} type="button" onClick={chooseEditing} className={lab.segmentItem({ active: editing === key })}>
        <RichMathText text={editLabel} />
      </button>
    );
  });
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  const toggleB = (id: string) => setB(toggleIn(b, id));
  const toggleC = (id: string) => setC(toggleIn(c, id));
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={clearActive} className={lab.toggle({ shape: "pill", outlined: true })}>
          {copy.clearLabel}
        </button>
      </div>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={prop.row()}>
            <span className={lab.label()}>{config.editLabel}</span>
            <div className={lab.segment()}>
              {editTabs}
            </div>
          </div>
          <div className={prop.graphFrame()}>
            <PropArrowGraph stalls={members} rel={active.rel} selected={active.selected} onNodeClick={draw} />
            <p className={prop.graphHint()}>
              {graphHint}
            </p>
            <div className={prop.relationBox()}>
              <div><MathTex tex={`${names.first} = ${pairsTex(r.rel)}`} /></div>
              <div><MathTex tex={`${names.second} = ${pairsTex(s.rel)}`} /></div>
            </div>
          </div>
          <OpsOperationPicker
            config={config}
            members={members}
            active={operation.id}
            b={b}
            c={c}
            onPick={setOpId}
            onToggleB={toggleB}
            onToggleC={toggleC}
          />
        </div>
        <OpsBenchResult key={operation.id} config={config} members={members} operation={operation} outcome={outcome} />
      </div>
    </section>
  );
}
