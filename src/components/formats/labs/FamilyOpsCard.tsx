"use client";

import React, { useState } from "react";
import type { UnionsLabConfig } from "@/data/topic-schema";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";

const fmtSet = (arr: string[]) => (arr.length === 0 ? "\\emptyset" : `\\{${arr.join(", ")}\\}`);

const FAMILY_OPS_CARD = {
  box: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" }) },
  boxName: { className: "text-xs font-bold" },
  boxMembers: { className: "flex flex-wrap gap-1.5" },
  boxGrid: { className: "grid grid-cols-1 gap-3.5 sm:grid-cols-3" },
  result: { className: surface({ variant: "elevated", radius: "2xl", padding: "sm" }) },
  resultFormula: { className: "mt-1.5" },
} as const;

interface BoxPanelProps {
  readonly config: UnionsLabConfig;
  readonly items: string[];
  readonly toggleIn: (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => void;
  readonly set: React.Dispatch<React.SetStateAction<string[]>>;
  readonly name: string;
}

/** One set of the family, its members to switch on and off. */
function BoxPanel({ config, items, toggleIn, set, name }: BoxPanelProps) {
  const memberToggles = config.familyUniverse.map((ch) => {
    const isOn = items.includes(ch);
    const toggleMember = () => toggleIn(set, ch);
    const memberButtonClassName = lab.memberToggle({ active: isOn, shape: "letter", fill: "secondary" });
    return (
      <button key={ch} type={BUTTON_TYPE} onClick={toggleMember} className={memberButtonClassName}>
        {ch}
      </button>
    );
  });
  return (
    <div {...FAMILY_OPS_CARD.box}>
      <div {...FAMILY_OPS_CARD.boxName}>
        {config.boxPrefix} {name} {config.boxSuffix}
      </div>
      <div {...FAMILY_OPS_CARD.boxMembers}>{memberToggles}</div>
    </div>
  );
}

export function FamilyOpsCard({ config }: { readonly config: UnionsLabConfig }) {
  const [box1, setBox1] = useState<string[]>(["a", "b"]);
  const [box2, setBox2] = useState<string[]>(["a", "d", "e"]);
  const [box3, setBox3] = useState<string[]>(["a", "d"]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) =>
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const bigUnion = config.familyUniverse.filter((x) => box1.includes(x) || box2.includes(x) || box3.includes(x));
  const bigInter = config.familyUniverse.filter((x) => box1.includes(x) && box2.includes(x) && box3.includes(x));

  const boxPanels = [
    { name: "B₁", items: box1, set: setBox1 },
    { name: "B₂", items: box2, set: setBox2 },
    { name: "B₃", items: box3, set: setBox3 },
  ].map(({ items, set, name }) => <BoxPanel key={name} config={config} items={items} toggleIn={toggleIn} set={set} name={name} />);
  const unionTex = `\\bigcup A = ${fmtSet(bigUnion)}`;
  const intersectionTex = `\\bigcap A = ${fmtSet(bigInter)}`;
  return (
    <section className={LAB_LOOKS.card}>
      <LabTitle eyebrow={config.familyEyebrow} title={config.familyTitle} look={LAB_EYEBROWS.secondary} />

      <div {...FAMILY_OPS_CARD.boxGrid}>{boxPanels}</div>

      <div className={LAB_LOOKS.twoColumns}>
        <div {...FAMILY_OPS_CARD.result}>
          <div className={lab.label()}>{config.bigUnionLabel}</div>
          <FormulaBox className={FAMILY_OPS_CARD.resultFormula.className} tex={unionTex} />
        </div>
        <div {...FAMILY_OPS_CARD.result}>
          <div className={lab.label()}>{config.bigInterLabel}</div>
          <FormulaBox className={FAMILY_OPS_CARD.resultFormula.className} tex={intersectionTex} />
        </div>
      </div>
    </section>
  );
}
