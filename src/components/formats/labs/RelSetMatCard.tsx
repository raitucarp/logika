"use client";

import React, { useMemo, useState } from "react";
import { filter, find, isEmpty, join, map, range, startsWith } from "lodash-es";
import type { RelSetMatConfig, RelSetMatRelationId } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RelSetMat3D } from "./RelSetMat3D";
import { matTest, pairTex, relationKeys, subsetLabel, subsetTex, subsetsOf } from "./relset-math";
import { lab } from "./lab.styles";
import { relSet as s } from "./RelSetLabs.styles";

type Mode = "explore" | "exercise";
type Result = "hit" | "miss" | null;

const splitKey = (key: string) => map(key.split("-"), Number);

/** Experiment 3 · the relation ⊆ on ℘({a, b, c}) as a 3D mat: explore it, or raise its tiles yourself. */
export function RelSetMatCard({ config }: { config: RelSetMatConfig }) {
  const [relId, setRelId] = useState<RelSetMatRelationId>(config.relations[0]?.id ?? "subseteq");
  const [mode, setMode] = useState<Mode>("explore");
  const [found, setFound] = useState<string[]>([]);
  const [missKey, setMissKey] = useState<string | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [focusKey, setFocusKey] = useState<string | null>(null);

  const subsets = useMemo(() => subsetsOf(config.baseSet), [config.baseSet]);
  const labels = useMemo(() => map(subsets, subsetLabel), [subsets]);
  const relation = find(config.relations, { id: relId }) ?? config.relations[0];
  const test = matTest(relation.id, subsets);
  const allKeys = relationKeys(subsets.length, test);
  const shown = mode === "explore" ? allKeys : filter(allKeys, (k) => found.includes(k));
  const done = mode === "exercise" && found.length === allKeys.length;

  const restart = () => {
    setFound([]);
    setMissKey(null);
    setResult(null);
  };
  const pickRelation = (id: RelSetMatRelationId) => {
    setRelId(id);
    restart();
  };
  const pick = (key: string) => {
    setFocusKey(key);
    if (mode === "explore") return;
    const hit = allKeys.includes(key);
    setResult(hit ? "hit" : "miss");
    setMissKey(hit ? null : key);
    if (hit && !found.includes(key)) setFound([...found, key]);
  };

  const claimTex = (i: number, j: number) =>
    `${subsetTex(subsets[i])} ${test(i, j) ? relation.symbolTex : relation.notSymbolTex} ${subsetTex(subsets[j])}`;
  /** In the exercise the verdict stays hidden until the tile has been tried. */
  const revealed = (key: string) => mode === "explore" || found.includes(key) || key === missKey;
  const focusTex = focusKey
    ? revealed(focusKey)
      ? claimTex(splitKey(focusKey)[0], splitKey(focusKey)[1])
      : `${pairTex(subsetTex(subsets[splitKey(focusKey)[0]]), subsetTex(subsets[splitKey(focusKey)[1]]))} \\;?`
    : null;
  const lines = filter(
    map(range(subsets.length), (i) =>
      join(map(filter(shown, (k) => startsWith(k, `${i}-`)), (k) => pairTex(subsetTex(subsets[i]), subsetTex(subsets[splitKey(k)[1]]))), ",\\; ")
    ),
    (line) => !isEmpty(line)
  );

  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        {done && <span className={lab.badge({ tone: "solid" })}><RichMathText text={config.doneBadge} /></span>}
      </div>

      <div className={s.controls()}>
        <div className={s.controlGroup()}>
          {map(config.relations, (r) => (
            <button key={r.id} type="button" onClick={() => pickRelation(r.id)} className={lab.toggle({ active: r.id === relation.id })}>
              <RichMathText text={r.label} />
            </button>
          ))}
        </div>
        <div className={lab.segment()}>
          {map([["explore", config.exploreLabel], ["exercise", config.exerciseLabel]] as const, ([m, label]) => (
            <button key={m} type="button" onClick={() => { setMode(m); restart(); }} className={lab.segmentItem({ active: mode === m })}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <RelSetMat3D labels={labels} raisedKeys={shown} missKey={missKey} hint={config.stageHint} onHover={setFocusKey} onPick={pick} />

      <div className={s.layout()}>
        <div className={s.panel()}>
          <div className={s.readout({ tone: focusTex === null ? "idle" : "outsider" })}>
            {focusTex === null ? <RichMathText text={config.pickPrompt} /> : <MathTex tex={focusTex} />}
          </div>
          <p className={s.note()}><RichMathText text={mode === "explore" ? relation.note : config.exercisePrompt} /></p>
          {mode === "exercise" && result && (
            <p className={s.feedback({ ok: result === "hit" })}><RichMathText text={result === "hit" ? config.hitNote : config.missNote} /></p>
          )}
        </div>
        <div className={s.panel()}>
          <div className={s.count()}>
            <span className={lab.label({ size: "xs", caps: true })}>{mode === "explore" ? config.countLabel : config.foundLabel}</span>
            <MathTex tex={mode === "explore" ? String(allKeys.length) : `${found.length} \\;/\\; ${allKeys.length}`} />
            {mode === "exercise" && (
              <div className={s.progress()}>
                <div className={s.progressFill()} style={{ width: `${(found.length / Math.max(1, allKeys.length)) * 100}%` }} />
              </div>
            )}
          </div>
          {mode === "exercise" && (
            <div className={s.controlGroup()}>
              <button type="button" onClick={() => setFound(allKeys)} className={lab.toggle({ outlined: true })}>{config.revealLabel}</button>
              <button type="button" onClick={restart} className={lab.toggle({ outlined: true })}>{config.resetLabel}</button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className={lab.label({ size: "xs", caps: true })}>{config.listingLabel}</div>
        <div className={s.listing()}>
          {map(lines, (line) => <div key={line} className={s.groupLine()}><MathTex tex={line} /></div>)}
        </div>
      </div>
    </section>
  );
}
