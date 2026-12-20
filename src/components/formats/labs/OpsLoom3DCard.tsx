"use client";

import React, { useMemo, useState } from "react";
import { find, isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { OpsLoomConfig, OpsMember, OpsRelationNames } from "@/data/schema/operations-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { OpsLoom3D } from "./OpsLoom3D";
import type { LoomMode } from "./ops-loom-motion";
import { loomReadout } from "./ops-loom-readout";
import { pairsTex, toPairs } from "./ops-relation-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ops } from "./OperationsLabs.styles";

const MODES: LoomMode[] = ["base", "converse", "productRS", "productSR"];

const OPS_LOOM3_D_CARD_IDLE_DETAIL = { className: prop.detail({ tone: "idle" }) } as const;

/** Lab 3: the workshop loom in 3D. Flipping turns every R head round; joining ties two ropes into one gold rope. */
export function OpsLoom3DCard({
  config,
  members,
  names,
}: {
  readonly config: OpsLoomConfig;
  readonly members: OpsMember[];
  readonly names: OpsRelationNames;
}) {
  const [patternId, setPatternId] = useState(config.patterns[0]?.id ?? "");
  const [mode, setMode] = useState<LoomMode>("base");
  const [picked, setPicked] = useState<string | null>(null);

  const domain = useMemo(() => map(members, "id"), [members]);
  const pattern = find(config.patterns, { id: patternId }) ?? config.patterns[0];
  const r = useMemo(() => toPairs(pattern.r), [pattern]);
  const s = useMemo(() => toPairs(pattern.s), [pattern]);
  const view = useMemo(() => ({ mode, picked }), [mode, picked]);
  const readout = loomReadout(mode, { config, names, domain, r, s, picked });
  const pickedName = find(members, { id: picked ?? "" })?.name;
  const modeLabel = (m: LoomMode) =>
    ({ base: config.baseLabel, converse: config.converseLabel, productRS: config.productRSLabel, productSR: config.productSRLabel })[m];

  const idleNote = match({ isBaseMode: mode === "base", isEmptyReadout: isEmpty(readout.lines) })
    .with({ isBaseMode: true }, () => config.pickPrompt)
    .with({ isEmptyReadout: true }, () => config.noRoutes)
    .otherwise(() => null);

  const choose = (id: string) => {
    setPatternId(id);
    setPicked(null);
  };

  const patternButtons = map(config.patterns, ({ id, label }) => {
    const choosePattern = () => choose(id);
    const patternButtonClassName = lab.toggle({ active: id === pattern.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePattern} className={patternButtonClassName}>
        {label}
      </button>
    );
  });
  const modeButtons = map(MODES, (m) => {
    const chooseMode = () => setMode(m);
    const modeButtonClassName = lab.toggle({ active: m === mode, shape: "pill" });
    return (
      <button key={m} type={BUTTON_TYPE} onClick={chooseMode} className={modeButtonClassName}>
        <RichMathText text={modeLabel(m)} />
      </button>
    );
  });
  const pickedTag = pickedName ? `${config.pickedPrefix} ${pickedName}` : null;
  const togglePicked = (id: string) => setPicked((prev) => (prev === id ? null : id));
  const resultLine = readout.resultTex ? <FormulaBox tex={readout.resultTex} /> : null;
  const readoutLines = map(readout.lines, (line) => (
    <div key={line}>
      <RichMathText text={line} />
    </div>
  ));
  const readoutPanel =
    idleNote !== null ? (
      <RichLine className={OPS_LOOM3_D_CARD_IDLE_DETAIL.className} text={idleNote} />
    ) : (
      <div className={ops.routeList()}>{readoutLines}</div>
    );
  const firstTex = `${names.first} = ${pairsTex(r)}`;
  const secondTex = `${names.second} = ${pairsTex(s)}`;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={prop.row()} label={config.patternsLabel}>
        {patternButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={pattern.note} />

      <LabelledRow className={prop.row()} label={config.modesLabel}>
        {modeButtons}
      </LabelledRow>

      <OpsLoom3D members={members} r={r} s={s} view={view} hint={config.stageHint} tag={pickedTag} onPick={togglePicked} />

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <RichLine className={prop.note()} text={readout.note} />
          <div className={ops.texStack()}>
            <FormulaBox tex={firstTex} />
            <FormulaBox tex={secondTex} />
            {resultLine}
          </div>
        </div>
        <LabelledRow className={prop.panel()} label={config.routesLabel}>
          {readoutPanel}
        </LabelledRow>
      </div>
    </LabCard>
  );
}
