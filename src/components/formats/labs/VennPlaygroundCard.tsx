"use client";

import React, { useState } from "react";
import type { UnionsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";

const fmtSet = (arr: string[]) => (arr.length === 0 ? "\\emptyset" : `\\{${arr.join(", ")}\\}`);

export function VennPlaygroundCard({ config }: { readonly config: UnionsLabConfig }) {
  const [setA, setSetA] = useState<string[]>(["a", "b", "c"]);
  const [setB, setSetB] = useState<string[]>(["b", "c", "d"]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) =>
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const unionAB = config.universe.filter((x) => setA.includes(x) || setB.includes(x));
  const interAB = config.universe.filter((x) => setA.includes(x) && setB.includes(x));
  const diffAB = config.universe.filter((x) => setA.includes(x) && !setB.includes(x));
  const diffBA = config.universe.filter((x) => setB.includes(x) && !setA.includes(x));
  const isDisjoint = interAB.length === 0;

  const disjointBadge = isDisjoint ? <span className={lab.badge({ tone: "solid" })}>{config.disjointBadge}</span> : null;
  const setPickers = [
    { label: config.setALabel, key: "setA" as const, list: setA, set: setSetA },
    { label: config.setBLabel, key: "setB" as const, list: setB, set: setSetB },
  ].map(({ list, set, key, label }) => {
    const memberToggles = config.universe.map((item) => {
      const isOn = list.includes(item);
      const toggleItem = () => toggleIn(set, item);
      return (
        <button
          key={item}
          type="button"
          onClick={toggleItem}
          className={lab.memberToggle({ active: isOn, shape: "mono", fill: key })}
        >
          {item}
        </button>
      );
    });
    return (
      <div key={label} className={surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" })}>
        <div className={lab.setLabel({ set: key })}>{label}</div>
        <div className="flex flex-wrap gap-2">
          {memberToggles}
        </div>
      </div>
    );
  });
  const circleAX = isDisjoint ? 175 : 215;
  const circleBX = isDisjoint ? 385 : 345;
  const labelAX = isDisjoint ? 115 : 150;
  const labelBX = isDisjoint ? 405 : 375;
  const overlapLabel = !isDisjoint ? <text x="280" y="46" textAnchor="middle" className="fill-[#6b4a10] dark:fill-[#d99b26]" fontSize="13" fontWeight="bold">A ∩ B</text> : null;
  const onlyInAText = diffAB.length ? diffAB.join(", ") : "—";
  const overlapMembers = !isDisjoint ? <text x="280" y="116" textAnchor="middle" className="fill-[#6b4a10] dark:fill-[#d99b26]" fontSize="18" fontWeight="bold">{interAB.join(", ")}</text> : null;
  const onlyInBText = diffBA.length ? diffBA.join(", ") : "—";
  const resultCards = [
    { label: config.cards.union, tex: `A \\cup B = ${fmtSet(unionAB)}` },
    { label: config.cards.intersection, tex: `A \\cap B = ${fmtSet(interAB)}` },
    { label: config.cards.diffAB, tex: `A \\setminus B = ${fmtSet(diffAB)}` },
    { label: config.cards.diffBA, tex: `B \\setminus A = ${fmtSet(diffBA)}` },
  ].map(({ label, tex }) => (
    <div key={label} className={surface({ variant: "elevated", radius: "2xl", className: "p-3.5" })}>
      <div className={lab.label({ size: "xs", caps: true })}>{label}</div>
      <div className="mt-1.5 overflow-x-auto text-xs sm:text-sm"><MathTex tex={tex} /></div>
    </div>
  ));
  return (
    <section className={surface({ padding: "lg", className: "space-y-6" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow()}>{config.vennEyebrow}</span>
          <h2 className={lab.title()}>
            <RichMathText text={config.vennTitle} />
          </h2>
        </div>
        {disjointBadge}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {setPickers}
      </div>

      <div className={surface({ variant: "canvas", radius: "2xl", padding: "sm" })}>
        <svg viewBox="0 0 560 220" className="h-auto max-h-56 w-full">
          <circle cx={circleAX} cy="110" r="88" fill="rgba(240,100,73,0.18)" stroke="#F06449" strokeWidth="2.5" />
          <circle cx={circleBX} cy="110" r="88" fill="rgba(15,118,110,0.18)" stroke="#0f766e" strokeWidth="2.5" />
          <text x={labelAX} y="46" className="fill-[#b43a29] dark:fill-[#f06449]" fontSize="14" fontWeight="bold">A \ B</text>
          <text x={labelBX} y="46" className="fill-[#0f766e] dark:fill-[#2dd4bf]" fontSize="14" fontWeight="bold">B \ A</text>
          {overlapLabel}
          <text x="175" y="116" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="bold">{onlyInAText}</text>
          {overlapMembers}
          <text x="385" y="116" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="bold">{onlyInBText}</text>
        </svg>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {resultCards}
      </div>
    </section>
  );
}
