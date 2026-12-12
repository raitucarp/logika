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
export function OpsLoom3DCard({ config, members, names }: { config: OpsLoomConfig; members: OpsMember[]; names: OpsRelationNames }) {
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

  const idleNote = match({ base: mode === "base", empty: isEmpty(readout.lines) })
    .with({ base: true }, () => config.pickPrompt)
    .with({ empty: true }, () => config.noRoutes)
    .otherwise(() => null);

  const choose = (id: string) => {
    setPatternId(id);
    setPicked(null);
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.patternsLabel}</span>
        {map(config.patterns, (p) => (
          <button key={p.id} type="button" onClick={() => choose(p.id)} className={lab.toggle({ active: p.id === pattern.id, shape: "pill" })}>
            {p.label}
          </button>
        ))}
      </div>
      <p className={prop.note()}><RichMathText text={pattern.note} /></p>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.modesLabel}</span>
        {map(MODES, (m) => (
          <button key={m} type="button" onClick={() => setMode(m)} className={lab.toggle({ active: m === mode, shape: "pill" })}>
            <RichMathText text={modeLabel(m)} />
          </button>
        ))}
      </div>

      <OpsLoom3D
        members={members}
        r={r}
        s={s}
        view={view}
        hint={config.stageHint}
        tag={pickedName ? `${config.pickedPrefix} ${pickedName}` : null}
        onPick={(id) => setPicked((prev) => (prev === id ? null : id))}
      />

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <p className={prop.note()}><RichMathText text={readout.note} /></p>
          <div className={ops.texStack()}>
            <div><MathTex tex={`${names.first} = ${pairsTex(r)}`} /></div>
            <div><MathTex tex={`${names.second} = ${pairsTex(s)}`} /></div>
            {readout.resultTex && <div><MathTex tex={readout.resultTex} /></div>}
          </div>
        </div>
        <div className={prop.panel()}>
          <span className={lab.label()}>{config.routesLabel}</span>
          {idleNote !== null ? (
            <p className={prop.detail({ tone: "idle" })}><RichMathText text={idleNote} /></p>
          ) : (
            <div className={ops.routeList()}>
              {map(readout.lines, (line) => <div key={line}><RichMathText text={line} /></div>)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
