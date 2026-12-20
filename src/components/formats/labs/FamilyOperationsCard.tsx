"use client";

import React, { useState } from "react";
import type { UnionsLabConfiguration } from "@/data/topic-schema";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";

interface RenderBoxPanelInput {
  items: string[];
  set: React.Dispatch<React.SetStateAction<string[]>>;
  name: string;
}

const formatSet = (array: string[]) => (array.length === 0 ? "\\emptyset" : `\\{${array.join(", ")}\\}`);

const FAMILY_OPERATIONS_CARD = {
  box: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" }) },
  boxName: { className: "text-xs font-bold" },
  boxMembers: { className: "flex flex-wrap gap-1.5" },
  boxGrid: { className: "grid grid-cols-1 gap-3.5 sm:grid-cols-3" },
  result: { className: surface({ variant: "elevated", radius: "2xl", padding: "sm" }) },
  resultFormula: { className: "mt-1.5" },
} as const;

interface BoxPanelProps {
  readonly configuration: UnionsLabConfiguration;
  readonly items: string[];
  readonly toggleIn: (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => void;
  readonly set: React.Dispatch<React.SetStateAction<string[]>>;
  readonly name: string;
}

/** One set of the family, its members to switch on and off. */
function BoxPanel({ configuration, items, toggleIn, set, name }: BoxPanelProps) {
  const renderMemberToggle = (letter: string) => {
    const isOn = items.includes(letter);
    const toggleMember = () => toggleIn(set, letter);
    const memberButtonClassName = lab.memberToggle({ active: isOn, shape: "letter", fill: "secondary" });
    return (
      <button key={letter} type={BUTTON_TYPE} onClick={toggleMember} className={memberButtonClassName}>
        {letter}
      </button>
    );
  };
  const memberToggles = configuration.familyUniverse.map(renderMemberToggle);
  return (
    <div {...FAMILY_OPERATIONS_CARD.box}>
      <div {...FAMILY_OPERATIONS_CARD.boxName}>
        {configuration.boxPrefix} {name} {configuration.boxSuffix}
      </div>
      <div {...FAMILY_OPERATIONS_CARD.boxMembers}>{memberToggles}</div>
    </div>
  );
}

interface FamilyOperationsCardProps {
  readonly configuration: UnionsLabConfiguration;
}

export function FamilyOperationsCard({ configuration }: FamilyOperationsCardProps) {
  const [box1, setBox1] = useState<string[]>(["a", "b"]);
  const [box2, setBox2] = useState<string[]>(["a", "d", "e"]);
  const [box3, setBox3] = useState<string[]>(["a", "d"]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    const toggleBoxMember = (previous: string[]) => {
      const isNotItem = (x: string) => x !== item;
      return previous.includes(item) ? previous.filter(isNotItem) : [...previous, item];
    };
    return setter(toggleBoxMember);
  };
  const isInAnyBox = (x: string) => box1.includes(x) || box2.includes(x) || box3.includes(x);

  const bigUnion = configuration.familyUniverse.filter(isInAnyBox);
  const isInEveryBox = (x: string) => box1.includes(x) && box2.includes(x) && box3.includes(x);
  const bigInter = configuration.familyUniverse.filter(isInEveryBox);
  const renderBoxPanel = ({ items, set, name }: RenderBoxPanelInput) => (
    <BoxPanel key={name} configuration={configuration} items={items} toggleIn={toggleIn} set={set} name={name} />
  );

  const boxPanels = [
    { name: "B₁", items: box1, set: setBox1 },
    { name: "B₂", items: box2, set: setBox2 },
    { name: "B₃", items: box3, set: setBox3 },
  ].map(renderBoxPanel);
  const unionTex = `\\bigcup A = ${formatSet(bigUnion)}`;
  const intersectionTex = `\\bigcap A = ${formatSet(bigInter)}`;
  return (
    <section className={LAB_LOOKS.card}>
      <LabTitle eyebrow={configuration.familyEyebrow} title={configuration.familyTitle} look={LAB_EYEBROWS.secondary} />

      <div {...FAMILY_OPERATIONS_CARD.boxGrid}>{boxPanels}</div>

      <div className={LAB_LOOKS.twoColumns}>
        <div {...FAMILY_OPERATIONS_CARD.result}>
          <div className={lab.label()}>{configuration.bigUnionLabel}</div>
          <FormulaBox className={FAMILY_OPERATIONS_CARD.resultFormula.className} tex={unionTex} />
        </div>
        <div {...FAMILY_OPERATIONS_CARD.result}>
          <div className={lab.label()}>{configuration.bigInterLabel}</div>
          <FormulaBox className={FAMILY_OPERATIONS_CARD.resultFormula.className} tex={intersectionTex} />
        </div>
      </div>
    </section>
  );
}
