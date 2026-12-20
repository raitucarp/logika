"use client";

import React from "react";
import { map } from "lodash-es";
import type { RelationSetMaterialConfiguration, RelationSetMaterialRelation } from "@/data/schema/relation-set-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RelationSetWeave3D } from "./RelationSetWeave3D";
import { useRelationSetMaterial } from "./use-relation-set-rug";
import { LAB_LOOKS } from "./lab-looks";
import { RelationSetWeaveHeader } from "./RelationSetWeaveHeader";
import { lab } from "./lab.styles";
import { relationSet as otherRelationSet } from "./RelationSetLabs.styles";
import { ResultPanel, MaterialReadout, PairListing } from "./RelationSetRugCard-parts";

interface RelationSetWeaveCardProps {
  readonly configuration: RelationSetMaterialConfiguration;
}

/** Experiment 3 · the relation ⊆ on ℘({a, b, c}) as a 3D mat: explore it, or raise its tiles yourself. */
export function RelationSetWeaveCard({ configuration }: RelationSetWeaveCardProps) {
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
  } = useRelationSetMaterial(configuration);

  const renderRelationButton = ({ id, label }: RelationSetMaterialRelation) => {
    const pickThisRelation = () => pickRelation(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={pickThisRelation}
        className={lab.toggle({ active: id === relation.id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };
  const relationButtons = map(configuration.relations, renderRelationButton);
  const renderModeButton = ([modeOption, label]: readonly ["explore", string] | readonly ["exercise", string]) => {
    const switchMode = () => {
      setMode(modeOption);
      restart();
    };
    return (
      <button
        key={modeOption}
        type={BUTTON_TYPE}
        onClick={switchMode}
        className={lab.segmentItem({ active: mode === modeOption })}
      >
        {label}
      </button>
    );
  };
  const modeButtons = map(
    [
      ["explore", configuration.exploreLabel],
      ["exercise", configuration.exerciseLabel],
    ] as const,
    renderModeButton
  );

  const revealAll = () => setFound(allKeys);

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <RelationSetWeaveHeader configuration={configuration} isDone={isDone} />

      <div className={otherRelationSet.controls()}>
        <div className={otherRelationSet.controlGroup()}>{relationButtons}</div>
        <div className={lab.segment()}>{modeButtons}</div>
      </div>

      <RelationSetWeave3D
        labels={labels}
        raisedKeys={shown}
        missKey={missKey}
        hint={configuration.stageHint}
        onHover={setFocusKey}
        onPick={pick}
      />

      <div className={otherRelationSet.layout()}>
        <MaterialReadout
          configuration={configuration}
          mode={mode}
          relation={relation}
          result={result}
          focusKey={focusKey}
          subsets={subsets}
          test={test}
          found={found}
          missKey={missKey}
        />
        <ResultPanel
          mode={mode}
          configuration={configuration}
          allKeys={allKeys}
          found={found}
          revealAll={revealAll}
          restart={restart}
        />
      </div>

      <PairListing subsets={subsets} shown={shown} configuration={configuration} />
    </section>
  );
}
