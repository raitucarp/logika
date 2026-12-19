"use client";

import React from "react";
import { filter, isEmpty, join, map, range, startsWith } from "lodash-es";
import type { RelSetMatConfig } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RelSetMat3D } from "./RelSetMat3D";
import { pairTex, subsetTex } from "./relset-math";
import { useRelSetMat } from "./use-relset-mat";
import { lab } from "./lab.styles";
import { relSet as s } from "./RelSetLabs.styles";

const splitKey = (key: string) => map(key.split("-"), Number);

/** Experiment 3 · the relation ⊆ on ℘({a, b, c}) as a 3D mat: explore it, or raise its tiles yourself. */
export function RelSetMatCard({ config }: { readonly config: RelSetMatConfig }) {
  const { mode, setMode, found, setFound, missKey, result, focusKey, setFocusKey, subsets, labels, relation, test, allKeys, shown, isDone, restart, pickRelation, pick } =
    useRelSetMat(config);

  const claimTex = (i: number, j: number) =>
    `${subsetTex(subsets[i])} ${test(i, j) ? relation.symbolTex : relation.notSymbolTex} ${subsetTex(subsets[j])}`;
  /** In the exercise the verdict stays hidden until the tile has been tried. */
  const isRevealed = (key: string) => mode === "explore" || found.includes(key) || key === missKey;
  const focusTexOf = (key: string) => {
    const [i, j] = splitKey(key);
    return isRevealed(key) ? claimTex(i, j) : `${pairTex(subsetTex(subsets[i]), subsetTex(subsets[j]))} \\;?`;
  };
  const focusTex = focusKey ? focusTexOf(focusKey) : null;
  const lines = filter(
    map(range(subsets.length), (i) =>
      join(map(filter(shown, (k) => startsWith(k, `${i}-`)), (k) => pairTex(subsetTex(subsets[i]), subsetTex(subsets[splitKey(k)[1]]))), ",\\; ")
    ),
    (line) => !isEmpty(line)
  );

  const doneBadge = isDone ? <span className={lab.badge({ tone: "solid" })}><RichMathText text={config.doneBadge} /></span> : null;
  const relationButtons = map(config.relations, ({ id, label }) => {
    const pickThisRelation = () => pickRelation(id);
    return (
      <button key={id} type="button" onClick={pickThisRelation} className={lab.toggle({ active: id === relation.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const modeButtons = map([["explore", config.exploreLabel], ["exercise", config.exerciseLabel]] as const, ([m, label]) => {
    const switchMode = () => { setMode(m); restart(); };
    return (
      <button key={m} type="button" onClick={switchMode} className={lab.segmentItem({ active: mode === m })}>
        {label}
      </button>
    );
  });
  const readoutClassName = s.readout({ tone: focusTex === null ? "idle" : "outsider" });
  const readoutBody = focusTex === null ? <RichMathText text={config.pickPrompt} /> : <MathTex tex={focusTex} />;
  const modeNote = mode === "explore" ? relation.note : config.exercisePrompt;
  const resultText = result === "hit" ? config.hitNote : config.missNote;
  const resultNote = mode === "exercise" && result ? <p className={s.feedback({ ok: result === "hit" })}><RichMathText text={resultText} /></p> : null;
  const countLabel = mode === "explore" ? config.countLabel : config.foundLabel;
  const countTex = mode === "explore" ? String(allKeys.length) : `${found.length} \\;/\\; ${allKeys.length}`;
  const progressStyle: React.CSSProperties = { width: `${(found.length / Math.max(1, allKeys.length)) * 100}%` };
  const progressBar = mode === "exercise" ? (
    <div className={s.progress()}>
      <div className={s.progressFill()} style={progressStyle} />
    </div>
  ) : null;
  const revealAll = () => setFound(allKeys);
  const exerciseControls = mode === "exercise" ? (
    <div className={s.controlGroup()}>
      <button type="button" onClick={revealAll} className={lab.toggle({ outlined: true })}>{config.revealLabel}</button>
      <button type="button" onClick={restart} className={lab.toggle({ outlined: true })}>{config.resetLabel}</button>
    </div>
  ) : null;
  const groupLines = map(lines, (line) => <div key={line} className={s.groupLine()}><MathTex tex={line} /></div>);
  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        {doneBadge}
      </div>

      <div className={s.controls()}>
        <div className={s.controlGroup()}>
          {relationButtons}
        </div>
        <div className={lab.segment()}>
          {modeButtons}
        </div>
      </div>

      <RelSetMat3D labels={labels} raisedKeys={shown} missKey={missKey} hint={config.stageHint} onHover={setFocusKey} onPick={pick} />

      <div className={s.layout()}>
        <div className={s.panel()}>
          <div className={readoutClassName}>
            {readoutBody}
          </div>
          <p className={s.note()}><RichMathText text={modeNote} /></p>
          {resultNote}
        </div>
        <div className={s.panel()}>
          <div className={s.count()}>
            <span className={lab.label({ size: "xs", caps: true })}>{countLabel}</span>
            <MathTex tex={countTex} />
            {progressBar}
          </div>
          {exerciseControls}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className={lab.label({ size: "xs", caps: true })}>{config.listingLabel}</div>
        <div className={s.listing()}>
          {groupLines}
        </div>
      </div>
    </section>
  );
}
