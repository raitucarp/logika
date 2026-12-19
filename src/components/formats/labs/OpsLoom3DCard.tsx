"use client";

import React, { useMemo, useState } from "react";
import { find, isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { OpsLoomConfig, OpsMember, OpsRelationNames } from "@/data/schema/operations-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { OpsLoom3D } from "./OpsLoom3D";
import type { LoomMode } from "./ops-loom-motion";
import { loomReadout } from "./ops-loom-readout";
import { pairsTex, toPairs } from "./ops-relation-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ops } from "./OperationsLabs.styles";

const MODES: LoomMode[] = ["base", "converse", "productRS", "productSR"];

/** Lab 3: the workshop loom in 3D. Flipping turns every R head round; joining ties two ropes into one gold rope. */
export function OpsLoom3DCard({ config, members, names }: { readonly config: OpsLoomConfig; readonly members: OpsMember[]; readonly names: OpsRelationNames }) {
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
    return (
      <button key={id} type="button" onClick={choosePattern} className={lab.toggle({ active: id === pattern.id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const modeButtons = map(MODES, (m) => {
    const chooseMode = () => setMode(m);
    return (
      <button key={m} type="button" onClick={chooseMode} className={lab.toggle({ active: m === mode, shape: "pill" })}>
        <RichMathText text={modeLabel(m)} />
      </button>
    );
  });
  const pickedTag = pickedName ? `${config.pickedPrefix} ${pickedName}` : null;
  const togglePicked = (id: string) => setPicked((prev) => (prev === id ? null : id));
  const resultLine = readout.resultTex ? <div><MathTex tex={readout.resultTex} /></div> : null;
  const readoutLines = map(readout.lines, (line) => <div key={line}><RichMathText text={line} /></div>);
  const readoutPanel = idleNote !== null ? (
    <p className={prop.detail({ tone: "idle" })}><RichMathText text={idleNote} /></p>
  ) : (
    <div className={ops.routeList()}>
      {readoutLines}
    </div>
  );
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.patternsLabel}</span>
        {patternButtons}
      </div>
      <p className={prop.note()}><RichMathText text={pattern.note} /></p>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.modesLabel}</span>
        {modeButtons}
      </div>

      <OpsLoom3D
        members={members}
        r={r}
        s={s}
        view={view}
        hint={config.stageHint}
        tag={pickedTag}
        onPick={togglePicked}
      />

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <p className={prop.note()}><RichMathText text={readout.note} /></p>
          <div className={ops.texStack()}>
            <div><MathTex tex={`${names.first} = ${pairsTex(r)}`} /></div>
            <div><MathTex tex={`${names.second} = ${pairsTex(s)}`} /></div>
            {resultLine}
          </div>
        </div>
        <div className={prop.panel()}>
          <span className={lab.label()}>{config.routesLabel}</span>
          {readoutPanel}
        </div>
      </div>
    </section>
  );
}
