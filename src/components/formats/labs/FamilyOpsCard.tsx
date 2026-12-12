"use client";

import React, { useState } from "react";
import type { UnionsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";

const fmtSet = (arr: string[]) => (arr.length === 0 ? "\\emptyset" : `\\{${arr.join(", ")}\\}`);

export function FamilyOpsCard({ config }: { config: UnionsLabConfig }) {
  const [box1, setBox1] = useState<string[]>(["a", "b"]);
  const [box2, setBox2] = useState<string[]>(["a", "d", "e"]);
  const [box3, setBox3] = useState<string[]>(["a", "d"]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) =>
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const bigUnion = config.familyUniverse.filter((x) => box1.includes(x) || box2.includes(x) || box3.includes(x));
  const bigInter = config.familyUniverse.filter((x) => box1.includes(x) && box2.includes(x) && box3.includes(x));

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.familyEyebrow}</span>
        <h2 className={lab.title()}>
          <RichMathText text={config.familyTitle} />
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {[
          { name: "B₁", items: box1, set: setBox1 },
          { name: "B₂", items: box2, set: setBox2 },
          { name: "B₃", items: box3, set: setBox3 },
        ].map((box) => (
          <div key={box.name} className={surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" })}>
            <div className="text-xs font-bold">{config.boxPrefix} {box.name} {config.boxSuffix}</div>
            <div className="flex flex-wrap gap-1.5">
              {config.familyUniverse.map((ch) => {
                const on = box.items.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleIn(box.set, ch)}
                    className={lab.memberToggle({ active: on, shape: "letter", fill: "secondary" })}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={surface({ variant: "elevated", radius: "2xl", padding: "sm" })}>
          <div className={lab.label()}>{config.bigUnionLabel}</div>
          <div className="mt-1.5"><MathTex tex={`\\bigcup A = ${fmtSet(bigUnion)}`} /></div>
        </div>
        <div className={surface({ variant: "elevated", radius: "2xl", padding: "sm" })}>
          <div className={lab.label()}>{config.bigInterLabel}</div>
          <div className="mt-1.5"><MathTex tex={`\\bigcap A = ${fmtSet(bigInter)}`} /></div>
        </div>
      </div>
    </section>
  );
}
