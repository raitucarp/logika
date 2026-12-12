"use client";

import React, { useState } from "react";
import type { UnionsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";

const fmtSet = (arr: string[]) => (arr.length === 0 ? "\\emptyset" : `\\{${arr.join(", ")}\\}`);

export function VennPlaygroundCard({ config }: { config: UnionsLabConfig }) {
  const [setA, setSetA] = useState<string[]>(["a", "b", "c"]);
  const [setB, setSetB] = useState<string[]>(["b", "c", "d"]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) =>
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const unionAB = config.universe.filter((x) => setA.includes(x) || setB.includes(x));
  const interAB = config.universe.filter((x) => setA.includes(x) && setB.includes(x));
  const diffAB = config.universe.filter((x) => setA.includes(x) && !setB.includes(x));
  const diffBA = config.universe.filter((x) => setB.includes(x) && !setA.includes(x));
  const isDisjoint = interAB.length === 0;

  return (
    <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
            {config.vennEyebrow}
          </span>
          <h2 className="font-display text-2xl font-bold mt-1">
            <RichMathText text={config.vennTitle} />
          </h2>
        </div>
        {isDisjoint && (
          <span className="rounded-full px-3.5 py-1.5 text-xs font-bold text-white" style={{ backgroundColor: "var(--accent-primary)" }}>
            {config.disjointBadge}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { label: config.setALabel, color: "#F06449", list: setA, set: setSetA },
          { label: config.setBLabel, color: "#0f766e", list: setB, set: setSetB },
        ].map((grp) => (
          <div key={grp.label} className="rounded-2xl p-4 space-y-2.5" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: grp.color }}>{grp.label}</div>
            <div className="flex flex-wrap gap-2">
              {config.universe.map((item) => {
                const on = grp.list.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleIn(grp.set, item)}
                    className="rounded-xl px-3.5 py-1.5 text-xs font-mono-code font-bold cursor-pointer transition-all"
                    style={{
                      backgroundColor: on ? grp.color : "var(--bg-surface)",
                      color: on ? "#fff" : "var(--ink-secondary)",
                      border: `1px solid ${on ? grp.color : "var(--border-hairline)"}`,
                    }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
        <svg viewBox="0 0 560 220" className="w-full h-auto max-h-56">
          <circle cx={isDisjoint ? 175 : 215} cy="110" r="88" fill="rgba(240,100,73,0.18)" stroke="#F06449" strokeWidth="2.5" />
          <circle cx={isDisjoint ? 385 : 345} cy="110" r="88" fill="rgba(15,118,110,0.18)" stroke="#0f766e" strokeWidth="2.5" />
          <text x={isDisjoint ? 115 : 150} y="46" fill="#F06449" fontSize="14" fontWeight="bold">A \ B</text>
          <text x={isDisjoint ? 405 : 375} y="46" fill="#0f766e" fontSize="14" fontWeight="bold">B \ A</text>
          {!isDisjoint && <text x="280" y="46" textAnchor="middle" fill="#D99B26" fontSize="13" fontWeight="bold">A ∩ B</text>}
          <text x="175" y="116" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="bold">{diffAB.length ? diffAB.join(", ") : "—"}</text>
          {!isDisjoint && <text x="280" y="116" textAnchor="middle" fill="#D99B26" fontSize="18" fontWeight="bold">{interAB.join(", ")}</text>}
          <text x="385" y="116" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="bold">{diffBA.length ? diffBA.join(", ") : "—"}</text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: config.cards.union, tex: `A \\cup B = ${fmtSet(unionAB)}` },
          { label: config.cards.intersection, tex: `A \\cap B = ${fmtSet(interAB)}` },
          { label: config.cards.diffAB, tex: `A \\setminus B = ${fmtSet(diffAB)}` },
          { label: config.cards.diffBA, tex: `B \\setminus A = ${fmtSet(diffBA)}` },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl p-3.5" style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border-hairline)" }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>{card.label}</div>
            <div className="mt-1.5 text-xs sm:text-sm overflow-x-auto"><MathTex tex={card.tex} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}
