"use client";

import React, { useMemo, useState } from "react";
import { filter, find, fromPairs, map } from "lodash-es";
import type { TreesKonigConfig } from "@/data/schema/trees-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { TreKonig3D } from "./TreKonig3D";
import { fanVisible, konigVisible, tipAfter } from "./tre-konig-math";
import { childMark, childTag, konigStatus, seqText, type KonigMode } from "./tre-konig-status";
import { banyanTones } from "./tre-banyan-paint";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { tre } from "./TreesLabs.styles";

/** Lab 3: walk up an endless, finitely branching banyan by always taking a child with endless descendants. */
export function TreKonig3DCard({ config }: { readonly config: TreesKonigConfig }) {
  const [mode, setMode] = useState<KonigMode>("konig");
  const [steps, setSteps] = useState(0);
  const [dead, setDead] = useState<string | null>(null);

  const knots = useMemo(() => (mode === "konig" ? konigVisible(steps) : fanVisible(config.fanShown)), [mode, steps, config.fanShown]);
  const tip = mode === "konig" ? tipAfter(steps) : "";
  const choices = filter(knots, "isChoice");
  const marks = useMemo(() => fromPairs(map(filter(knots, "isChoice"), (k) => [k.id, childMark(config, k)])), [knots, config]);
  const tones = useMemo(() => banyanTones(knots, tip, dead), [knots, tip, dead]);
  const status = konigStatus(config, { mode, steps, dead, tip, knots });

  const pick = (id: string) => {
    const knot = find(knots, { id });
    if (!knot?.isChoice) return;
    if (mode === "konig" && !Number.isFinite(knot.descendants)) {
      setSteps((s) => s + 1);
      setDead(null);
      return;
    }
    setDead(id);
  };
  const chooseMode = (next: KonigMode) => {
    setMode(next);
    setSteps(0);
    setDead(null);
  };
  const reset = () => chooseMode(mode);

  const stepBadge = mode === "konig" ? <span className={lab.badge({ tone: "solid" })}>{config.stepPrefix} {steps}</span> : null;
  const chooseKonig = () => chooseMode("konig");
  const chooseFan = () => chooseMode("fan");
  const modeNote = mode === "konig" ? config.konigNote : config.fanNote;
  const stageTag = mode === "konig" ? seqText(tip) : null;
  const pathRow = mode === "konig" ? (
    <div className={tre.pathRow()}>
      <span className={lab.label({ size: "xs", caps: true })}>{config.pathLabel}</span>
      <span className={tre.pathStep()}>{seqText(tip)}</span>
    </div>
  ) : null;
  const choiceButtons = map(choices, (k) => {
    const pickChoice = () => pick(k.id);
    const choiceClassName = tre.choice({ state: k.id === dead ? "dead" : "idle" });
    return (
      <button key={k.id} type="button" onClick={pickChoice} className={choiceClassName}>
        <span className={tre.choiceId()}>{seqText(k.id)}</span>
        <span className={tre.choiceTag({ infinite: !Number.isFinite(k.descendants) })}>{childTag(config, k)}</span>
      </button>
    );
  });
  const fanVerdict = mode === "fan" ? <p className={prop.detail({ tone: "breaks" })}><RichMathText text={config.fanVerdict} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        {stepBadge}
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.modesLabel}</span>
        <div className={lab.segment()}>
          <button type="button" onClick={chooseKonig} className={lab.segmentItem({ active: mode === "konig" })}>{config.konigLabel}</button>
          <button type="button" onClick={chooseFan} className={lab.segmentItem({ active: mode === "fan" })}>{config.fanLabel}</button>
        </div>
        <button type="button" onClick={reset} className={lab.toggle({ shape: "pill", outlined: true })}>{config.resetLabel}</button>
      </div>
      <p className={prop.note()}><RichMathText text={modeNote} /></p>

      <TreKonig3D knots={knots} marks={marks} tones={tones} hint={config.stageHint} tag={stageTag} onPick={pick} />

      {pathRow}
      <div className={tre.choiceRow()}>
        {choiceButtons}
      </div>
      <p className={prop.detail({ tone: status.tone })}><RichMathText text={status.text} /></p>
      {fanVerdict}
    </section>
  );
}
