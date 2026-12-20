"use client";

import React, { useState } from "react";
import type { UnionsLabConfiguration } from "@/data/topic-schema";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { LAB_BADGES, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { VENN_PLAYGROUND_CARD, VennPicture, SetPicker } from "./VennPlaygroundCard-parts";

interface RenderSetPickerInput {
  list: string[];
  set: React.Dispatch<React.SetStateAction<string[]>>;
  axis: "setA" | "setB";
  label: string;
}

interface RenderResultCardInput {
  label: string;
  tex: string;
}

const formatSet = (array: string[]) => (array.length === 0 ? "\\emptyset" : `\\{${array.join(", ")}\\}`);

const renderResultCard = ({ label, tex }: RenderResultCardInput) => (
  <div key={label} {...VENN_PLAYGROUND_CARD.resultBox}>
    <div className={LAB_LOOKS.smallCapsLabel}>{label}</div>
    <FormulaBox className={VENN_PLAYGROUND_CARD.resultFormula.className} tex={tex} />
  </div>
);

interface VennPlaygroundCardProps {
  readonly configuration: UnionsLabConfiguration;
}

export function VennPlaygroundCard({ configuration }: VennPlaygroundCardProps) {
  const [firstSet, setFirstSet] = useState<string[]>(["a", "b", "c"]);
  const [secondSet, setSecondSet] = useState<string[]>(["b", "c", "d"]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    const toggleMembership = (previous: string[]) => {
      const isNotItem = (x: string) => x !== item;
      return previous.includes(item) ? previous.filter(isNotItem) : [...previous, item];
    };
    return setter(toggleMembership);
  };
  const isInFirstSetOrInSecondSet = (x: string) => firstSet.includes(x) || secondSet.includes(x);

  const unionFirstSecond = configuration.universe.filter(isInFirstSetOrInSecondSet);
  const isInBothSets = (x: string) => firstSet.includes(x) && secondSet.includes(x);
  const interFirstSecond = configuration.universe.filter(isInBothSets);
  const isOnlyInFirst = (x: string) => firstSet.includes(x) && !secondSet.includes(x);
  const differenceFirstSecond = configuration.universe.filter(isOnlyInFirst);
  const isOnlyInSecond = (x: string) => secondSet.includes(x) && !firstSet.includes(x);
  const differenceSecondFirst = configuration.universe.filter(isOnlyInSecond);
  const isDisjoint = interFirstSecond.length === 0;

  const disjointBadge = isDisjoint ? <span className={LAB_BADGES.solid}>{configuration.disjointBadge}</span> : null;
  const renderSetPicker = ({ list, set, axis, label }: RenderSetPickerInput) => (
    <SetPicker
      key={label}
      configuration={configuration}
      list={list}
      toggleIn={toggleIn}
      set={set}
      axis={axis}
      label={label}
    />
  );
  const setPickers = [
    { label: configuration.firstSetLabel, axis: "setA" as const, list: firstSet, set: setFirstSet },
    { label: configuration.secondSetLabel, axis: "setB" as const, list: secondSet, set: setSecondSet },
  ].map(renderSetPicker);

  const resultCards = [
    { label: configuration.cards.union, tex: `A \\cup B = ${formatSet(unionFirstSecond)}` },
    { label: configuration.cards.intersection, tex: `A \\cap B = ${formatSet(interFirstSecond)}` },
    { label: configuration.cards.differenceFirstSecond, tex: `A \\setminus B = ${formatSet(differenceFirstSecond)}` },
    { label: configuration.cards.differenceSecondFirst, tex: `B \\setminus A = ${formatSet(differenceSecondFirst)}` },
  ].map(renderResultCard);
  return (
    <section {...VENN_PLAYGROUND_CARD.card}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={configuration.vennEyebrow} title={configuration.vennTitle} look={lab.eyebrow()} />
        {disjointBadge}
      </div>

      <div className={LAB_LOOKS.twoColumns}>{setPickers}</div>

      <VennPicture
        isDisjoint={isDisjoint}
        differenceFirstSecond={differenceFirstSecond}
        intersection={interFirstSecond}
        differenceSecondFirst={differenceSecondFirst}
      />

      <div {...VENN_PLAYGROUND_CARD.resultGrid}>{resultCards}</div>
    </section>
  );
}
