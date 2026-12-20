"use client";

import React from "react";
import { map } from "lodash-es";
import type { RelSetMatConfig } from "@/data/schema/relation-set-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RelSetMat3D } from "./RelSetMat3D";
import { useRelSetMat } from "./use-relset-mat";
import { LAB_BADGES, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { relSet as s } from "./RelSetLabs.styles";
import { ResultPanel, MatReadout, PairListing } from "./RelSetMatCard-parts";

/** Experiment 3 · the relation ⊆ on ℘({a, b, c}) as a 3D mat: explore it, or raise its tiles yourself. */
export function RelSetMatCard({ config }: { readonly config: RelSetMatConfig }) {
  const {
    mode,
    setMode,
    found,
    setFound,
    missKey,
    result,
    focusKey,
    setFocusKey,
    subsets,
    labels,
    relation,
    test,
    allKeys,
    shown,
    isDone,
    restart,
    pickRelation,
    pick,
  } = useRelSetMat(config);

  const doneBadge = isDone ? (
    <span className={LAB_BADGES.solid}>
      <RichMathText text={config.doneBadge} />
    </span>
  ) : null;
  const relationButtons = map(config.relations, ({ id, label }) => {
    const pickThisRelation = () => pickRelation(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickThisRelation} className={lab.toggle({ active: id === relation.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const modeButtons = map(
    [
      ["explore", config.exploreLabel],
      ["exercise", config.exerciseLabel],
    ] as const,
    ([m, label]) => {
      const switchMode = () => {
        setMode(m);
        restart();
      };
      return (
        <button key={m} type={BUTTON_TYPE} onClick={switchMode} className={lab.segmentItem({ active: mode === m })}>
          {label}
        </button>
      );
    },
  );

  const revealAll = () => setFound(allKeys);

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.gold} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        {doneBadge}
      </div>

      <div className={s.controls()}>
        <div className={s.controlGroup()}>{relationButtons}</div>
        <div className={lab.segment()}>{modeButtons}</div>
      </div>

      <RelSetMat3D labels={labels} raisedKeys={shown} missKey={missKey} hint={config.stageHint} onHover={setFocusKey} onPick={pick} />

      <div className={s.layout()}>
        <MatReadout
          config={config}
          mode={mode}
          relation={relation}
          result={result}
          focusKey={focusKey}
          subsets={subsets}
          test={test}
          found={found}
          missKey={missKey}
        />
        <ResultPanel mode={mode} config={config} allKeys={allKeys} found={found} revealAll={revealAll} restart={restart} />
      </div>

      <PairListing subsets={subsets} shown={shown} config={config} />
    </section>
  );
}
