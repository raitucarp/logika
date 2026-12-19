"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import type { ImportantSetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { binaryLoom as s } from "./BinaryLoomCard.styles";

export function BinaryLoomCard({ config }: { readonly config: ImportantSetsLabConfig }) {
  const [bits, setBits] = useState<string[]>(["0", "1", "0"]);

  const threadZero = () => setBits((prev) => (prev.length < 12 ? [...prev, "0"] : prev));
  const threadOne = () => setBits((prev) => (prev.length < 12 ? [...prev, "1"] : prev));
  const unthreadLast = () => setBits((prev) => prev.slice(0, -1));
  const clearBits = () => setBits([]);
  const weavingText = bits.length === 0 ? config.emptyStringLabel : bits.join("");
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.loomEyebrow}</span>
        <h2 className={lab.title()}>
          <RichMathText text={config.loomTitle} />
        </h2>
        <p className={text({ leading: "none", className: "mt-1" })}>
          <RichMathText text={config.loomHint} />
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={threadZero}
          className={s.button({ tone: "primary" })}
        >
          {config.addZeroLabel}
        </button>
        <button
          type="button"
          onClick={threadOne}
          className={s.button({ tone: "secondary" })}
        >
          {config.addOneLabel}
        </button>
        <button type="button" onClick={unthreadLast} className={s.button()}>
          {config.popLabel}
        </button>
        <button type="button" onClick={clearBits} className={s.button()}>
          <Trash2 className="h-3.5 w-3.5" /> {config.clearLabel}
        </button>
      </div>

      <div className={s.display()}>
        <div>
          <div className={lab.label({ size: "xs", caps: true })}>
            <RichMathText text={config.currentPrefix} />
          </div>
          <div className={s.bits()}>{weavingText}</div>
        </div>
        <div className={s.length()}>
          <MathTex tex={`\\operatorname{len}(x) = ${bits.length}`} />
        </div>
      </div>
    </section>
  );
}
