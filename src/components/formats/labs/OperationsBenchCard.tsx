"use client";

import { useMemo, useState } from "react";
import { find, map, xor } from "lodash-es";
import type { OperationsOperationId, OperationsPairPreset } from "@/data/schema/operations-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { OperationsOperationPicker } from "./OperationsOperationPicker";
import { OperationsBenchResult } from "./OperationsBenchResult";
import { benchOutcome } from "./operations-bench-outcome";
import { sortMembers, toPairs } from "./operations-relation-math";
import { usePropRelation } from "./use-prop-relation";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { RelationGraph } from "./OperationsBenchCard-parts";
import type { Editing, OperationsBenchCardProps, RenderEditTabInput } from "./operations-bench-card-types";

/** Lab 1: draw R and S, then convert, restrict, apply or compose them and see which arrows made each output. */
export function OperationsBenchCard({ configuration, members, names, copy }: OperationsBenchCardProps) {
  const domain = useMemo(() => map(members, "id"), [members]);
  const first = configuration.presets[0];
  const firstRelation = usePropRelation(domain, toPairs(first?.firstRelation ?? []));
  const secondRelation = usePropRelation(domain, toPairs(first?.secondRelation ?? []));
  const [presetId, setPresetId] = useState<string | null>(first?.id ?? null);
  const [editing, setEditing] = useState<Editing>("r");
  const [operationId, setOperationId] = useState<OperationsOperationId>(configuration.operations[0]?.id ?? "converse");
  const [restrictSet, setRestrictSet] = useState<string[]>(configuration.startRestrictSet);
  const [imageSet, setImageSet] = useState<string[]>(configuration.startImageSet);

  const operation = find(configuration.operations, { id: operationId }) ?? configuration.operations[0];
  const outcome = benchOutcome(operation.id, operation, {
    domain,
    firstRelation: firstRelation.relation,
    secondRelation: secondRelation.relation,
    restrictionSet: restrictSet,
    applicationSet: imageSet,
    setTex: { restrict: configuration.restrictSetTex, image: configuration.imageSetTex },
  });
  const preset = find(configuration.presets, { id: presetId ?? "" });
  const active = editing === "r" ? firstRelation : secondRelation;

  const loadPreset = (id: string) => {
    const next = find(configuration.presets, { id });
    if (!next) return;
    setPresetId(id);
    firstRelation.replace(toPairs(next.firstRelation));
    secondRelation.replace(toPairs(next.secondRelation));
  };

  const draw = (id: string) => {
    if (active.clickNode(id) !== null) setPresetId(null);
  };

  const toggleIn = (list: string[], id: string) => sortMembers(domain, xor(list, [id]));
  const renderPresetButton = ({ id, label }: OperationsPairPreset) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const clearActive = () => {
    setPresetId(null);
    active.replace([]);
  };
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;
  const renderEditTab = (key: RenderEditTabInput) => {
    const chooseEditing = () => setEditing(key);
    const editLabel = key === "r" ? configuration.editFirstRelationLabel : configuration.editSecondRelationLabel;
    return (
      <button
        key={key}
        type={BUTTON_TYPE}
        onClick={chooseEditing}
        className={lab.segmentItem({ active: editing === key })}
      >
        <RichMathText text={editLabel} />
      </button>
    );
  };
  const editTabs = map(["r", "s"] as const, renderEditTab);

  const toggleRestrict = (id: string) => setRestrictSet(toggleIn(restrictSet, id));
  const toggleImage = (id: string) => setImageSet(toggleIn(imageSet, id));

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clearActive} className={LAB_BUTTONS.outlined}>
          {copy.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <LabelledRow className={prop.row()} label={configuration.editLabel}>
            <div className={lab.segment()}>{editTabs}</div>
          </LabelledRow>
          <RelationGraph
            copy={copy}
            names={names}
            firstRelation={firstRelation}
            secondRelation={secondRelation}
            members={members}
            active={active}
            draw={draw}
          />
          <OperationsOperationPicker
            configuration={configuration}
            members={members}
            active={operation.id}
            restrictSet={restrictSet}
            imageSet={imageSet}
            onPick={setOperationId}
            onToggleRestrict={toggleRestrict}
            onToggleImage={toggleImage}
          />
        </div>
        <OperationsBenchResult
          key={operation.id}
          configuration={configuration}
          members={members}
          operation={operation}
          outcome={outcome}
        />
      </div>
    </LabCard>
  );
}
