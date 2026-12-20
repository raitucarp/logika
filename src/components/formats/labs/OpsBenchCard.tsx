"use client";

import React, { useMemo, useState } from "react";
import { find, map, xor } from "lodash-es";
import type { OpsBenchConfig, OpsMember, OpsOperationId, OpsRelationNames } from "@/data/schema/operations-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { OpsOperationPicker } from "./OpsOperationPicker";
import { OpsBenchResult } from "./OpsBenchResult";
import { benchOutcome } from "./ops-bench-outcome";
import { sortMembers, toPairs } from "./ops-relation-math";
import { usePropRelation } from "./use-prop-relation";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { RelationGraph } from "./OpsBenchCard-parts";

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
  const outcome = benchOutcome(operation.id, operation, {
    domain,
    r: r.rel,
    s: s.rel,
    b,
    c,
    setTex: { restrict: config.restrictSetTex, image: config.imageSetTex },
  });
  const preset = find(config.presets, { id: presetId ?? "" });
  const active = editing === "r" ? r : s;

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
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  const clearActive = () => {
    setPresetId(null);
    active.replace([]);
  };
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;
  const editTabs = map(["r", "s"] as const, (key) => {
    const chooseEditing = () => setEditing(key);
    const editLabel = key === "r" ? config.editRLabel : config.editSLabel;
    return (
      <button key={key} type={BUTTON_TYPE} onClick={chooseEditing} className={lab.segmentItem({ active: editing === key })}>
        <RichMathText text={editLabel} />
      </button>
    );
  });

  const toggleB = (id: string) => setB(toggleIn(b, id));
  const toggleC = (id: string) => setC(toggleIn(c, id));

  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={prop.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clearActive} className={LAB_BUTTONS.outlined}>
          {copy.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <LabelledRow className={prop.row()} label={config.editLabel}>
            <div className={lab.segment()}>{editTabs}</div>
          </LabelledRow>
          <RelationGraph copy={copy} names={names} r={r} s={s} members={members} active={active} draw={draw} />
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
    </LabCard>
  );
}
