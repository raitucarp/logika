"use client";

import React, { useMemo, useState } from "react";
import { constant, find, isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type {
  OperationsLoomConfiguration,
  OperationsMember,
  OperationsRelationNames,
  OperationsPairPreset,
} from "@/data/schema/operations-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { OperationsLoom3D } from "./OperationsLoom3D";
import type { LoomMode } from "./operations-loom-motion";
import { loomReadout } from "./operations-loom-readout";
import { pairsTex, toPairs } from "./operations-relation-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { operations } from "./OperationsLabs.styles";

const MODES: LoomMode[] = ["base", "converse", "productRS", "productSR"];

const OPERATIONS_LOOM_3D_CARD_IDLE_DETAIL = { className: prop.detail({ tone: "idle" }) } as const;

const renderReadoutLine = (line: string) => (
  <div key={line}>
    <RichMathText text={line} />
  </div>
);

interface OperationsLoom3DCardProps {
  readonly configuration: OperationsLoomConfiguration;
  readonly members: OperationsMember[];
  readonly names: OperationsRelationNames;
}

/** Lab 3: the workshop loom in 3D. Flipping turns every R head round; joining ties two ropes into one gold rope. */
export function OperationsLoom3DCard({ configuration, members, names }: OperationsLoom3DCardProps) {
  const [patternId, setPatternId] = useState(configuration.patterns[0]?.id ?? "");
  const [mode, setMode] = useState<LoomMode>("base");
  const [picked, setPicked] = useState<string | null>(null);

  const domain = useMemo(() => map(members, "id"), [members]);
  const pattern = find(configuration.patterns, { id: patternId }) ?? configuration.patterns[0];
  const firstRelation = useMemo(() => toPairs(pattern.firstRelation), [pattern]);
  const secondRelation = useMemo(() => toPairs(pattern.secondRelation), [pattern]);
  const view = useMemo(() => ({ mode, picked }), [mode, picked]);
  const readout = loomReadout(mode, { configuration, names, domain, firstRelation, secondRelation, picked });
  const pickedName = find(members, { id: picked ?? "" })?.name;
  const modeLabel = (mode: LoomMode) =>
    ({
      base: configuration.baseLabel,
      converse: configuration.converseLabel,
      productRS: configuration.productFirstSecondLabel,
      productSR: configuration.productSecondFirstLabel,
    })[mode];

  const idleNote = match({ isBaseMode: mode === "base", isEmptyReadout: isEmpty(readout.lines) })
    .with({ isBaseMode: true }, constant(configuration.pickPrompt))
    .with({ isEmptyReadout: true }, constant(configuration.noRoutes))
    .otherwise(constant(null));

  const choose = (id: string) => {
    setPatternId(id);
    setPicked(null);
  };
  const renderPatternButton = ({ id, label }: OperationsPairPreset) => {
    const choosePattern = () => choose(id);
    const patternButtonClassName = lab.toggle({ active: id === pattern.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePattern} className={patternButtonClassName}>
        {label}
      </button>
    );
  };

  const patternButtons = map(configuration.patterns, renderPatternButton);
  const renderModeButton = (otherMode: LoomMode) => {
    const chooseMode = () => setMode(otherMode);
    const modeButtonClassName = lab.toggle({ active: otherMode === mode, shape: "pill" });
    return (
      <button key={otherMode} type={BUTTON_TYPE} onClick={chooseMode} className={modeButtonClassName}>
        <RichMathText text={modeLabel(otherMode)} />
      </button>
    );
  };
  const modeButtons = map(MODES, renderModeButton);
  const pickedTag = pickedName ? `${configuration.pickedPrefix} ${pickedName}` : null;
  const togglePicked = (id: string) => {
    const updatePicked = (previous: string | null) => (previous === id ? null : id);
    return setPicked(updatePicked);
  };
  const resultLine = readout.resultTex ? <FormulaBox tex={readout.resultTex} /> : null;
  const readoutLines = map(readout.lines, renderReadoutLine);
  const readoutPanel =
    idleNote !== null ? (
      <RichLine className={OPERATIONS_LOOM_3D_CARD_IDLE_DETAIL.className} text={idleNote} />
    ) : (
      <div className={operations.routeList()}>{readoutLines}</div>
    );
  const firstTex = `${names.first} = ${pairsTex(firstRelation)}`;
  const secondTex = `${names.second} = ${pairsTex(secondRelation)}`;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.patternsLabel}>
        {patternButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={pattern.note} />

      <LabelledRow className={prop.row()} label={configuration.modesLabel}>
        {modeButtons}
      </LabelledRow>

      <OperationsLoom3D
        members={members}
        firstRelation={firstRelation}
        secondRelation={secondRelation}
        view={view}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={togglePicked}
      />

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <RichLine className={prop.note()} text={readout.note} />
          <div className={operations.texStack()}>
            <FormulaBox tex={firstTex} />
            <FormulaBox tex={secondTex} />
            {resultLine}
          </div>
        </div>
        <LabelledRow className={prop.panel()} label={configuration.routesLabel}>
          {readoutPanel}
        </LabelledRow>
      </div>
    </LabCard>
  );
}
