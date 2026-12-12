"use client";

import React, { useMemo, useState } from "react";
import { filter, find, fromPairs, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesKonigConfig } from "@/data/schema/trees-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { TreKonig3D } from "./TreKonig3D";
import { fillTemplate } from "./ord-poset-math";
import { fanVisible, konigVisible, sequenceOf, tipAfter, type KonigKnot } from "./tre-konig-math";
import { banyanTones } from "./tre-banyan-paint";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { tre } from "./TreesLabs.styles";

type Mode = "konig" | "fan";

/** A knot written as the sequence of child numbers that leads to it, e.g. ⟨1, 0, 2⟩. */
const seqText = (id: string) => `⟨${join(sequenceOf(id), ", ")}⟩`;

/** Lab 3: walk up an endless, finitely branching banyan by always taking a child with endless descendants. */
export function TreKonig3DCard({ config }: { config: TreesKonigConfig }) {
  const [mode, setMode] = useState<Mode>("konig");
  const [steps, setSteps] = useState(0);
  const [dead, setDead] = useState<string | null>(null);

  const knots = useMemo(() => (mode === "konig" ? konigVisible(steps) : fanVisible(config.fanShown)), [mode, steps, config.fanShown]);
  const tip = mode === "konig" ? tipAfter(steps) : "";
  const choices = filter(knots, "choice");
  const tags = useMemo(() => {
    const tagOf = (k: KonigKnot) =>
      k.descendants === Infinity ? config.infiniteTag : fillTemplate(config.finiteTag, { n: String(k.descendants) });
    return fromPairs(map(filter(knots, "choice"), (k) => [k.id, tagOf(k)]));
  }, [knots, config.infiniteTag, config.finiteTag]);
  const tones = useMemo(() => banyanTones(knots, tip, dead), [knots, tip, dead]);
  const deadKnot = find(knots, { id: dead ?? "" });

  const pick = (id: string) => {
    const knot = find(knots, { id });
    if (!knot?.choice) return;
    if (mode === "konig" && knot.descendants === Infinity) {
      setSteps((s) => s + 1);
      setDead(null);
      return;
    }
    setDead(id);
  };
  const chooseMode = (next: Mode) => {
    setMode(next);
    setSteps(0);
    setDead(null);
  };
  const reset = () => chooseMode(mode);

  const status = match({ mode, dead: deadKnot !== undefined, far: steps >= config.milestoneSteps, moved: steps > 0 })
    .with({ mode: "fan", dead: true }, () => fillTemplate(config.fanBranchNote, { n: String((deadKnot?.descendants ?? 0) + 1) }))
    .with({ mode: "fan" }, () => config.fanPrompt)
    .with({ dead: true }, () => fillTemplate(config.deadEndNote, { x: seqText(dead ?? ""), n: String(deadKnot?.descendants ?? 0) }))
    .with({ far: true }, () => fillTemplate(config.milestoneNote, { n: String(steps) }))
    .with({ moved: true }, () => fillTemplate(config.extendedNote, { x: seqText(tip) }))
    .otherwise(() => fillTemplate(config.choosePrompt, { x: seqText(tip), k: String(choices.length) }));

  const statusTone = match({ dead: dead !== null, far: mode === "konig" && steps >= config.milestoneSteps })
    .with({ dead: true }, () => "breaks" as const)
    .with({ far: true }, () => "holds" as const)
    .otherwise(() => "idle" as const);

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        {mode === "konig" && <span className={lab.badge({ tone: "solid" })}>{config.stepPrefix} {steps}</span>}
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.modesLabel}</span>
        <div className={lab.segment()}>
          <button type="button" onClick={() => chooseMode("konig")} className={lab.segmentItem({ active: mode === "konig" })}>{config.konigLabel}</button>
          <button type="button" onClick={() => chooseMode("fan")} className={lab.segmentItem({ active: mode === "fan" })}>{config.fanLabel}</button>
        </div>
        <button type="button" onClick={reset} className={lab.toggle({ shape: "pill", outlined: true })}>{config.resetLabel}</button>
      </div>
      <p className={prop.note()}><RichMathText text={mode === "konig" ? config.konigNote : config.fanNote} /></p>

      <TreKonig3D knots={knots} tags={tags} tones={tones} hint={config.stageHint} tag={mode === "konig" ? seqText(tip) : null} onPick={pick} />

      {mode === "konig" && (
        <div className={tre.pathRow()}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.pathLabel}</span>
          {map(sequenceOf(tip), (n, i) => <span key={i} className={tre.pathStep()}>{n}</span>)}
        </div>
      )}
      <div className={tre.choiceRow()}>
        {map(choices, (k) => (
          <button key={k.id} type="button" onClick={() => pick(k.id)} className={tre.choice({ state: k.id === dead ? "dead" : "idle" })}>
            <span className={tre.choiceId()}>{seqText(k.id)}</span>
            <span className={tre.choiceTag({ infinite: k.descendants === Infinity })}>{tags[k.id]}</span>
          </button>
        ))}
      </div>
      <p className={prop.detail({ tone: statusTone })}><RichMathText text={status} /></p>
      {mode === "fan" && <p className={prop.detail({ tone: "breaks" })}><RichMathText text={config.fanVerdict} /></p>}
    </section>
  );
}
