"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { match } from "ts-pattern";
import type { ImportantSetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { numberLayers as s } from "./NumberLayersCard.styles";
import { wordInk } from "./word-ink";

const TAP_SHRINK = { scale: 0.95 };

export function NumberLayersCard({ config }: { readonly config: ImportantSetsLabConfig }) {
  const [pickedId, setPickedId] = useState(config.samples[3]?.id ?? config.samples[0]?.id ?? "half");
  const pickedNum = config.samples.find(({ id }) => id === pickedId) ?? config.samples[0];
  if (!pickedNum) return null;

  const dotX = match(pickedNum)
    .with({ inN: true }, () => 280)
    .with({ inZ: true }, () => 430)
    .with({ inQ: true }, () => 485)
    .otherwise(() => 515);
  const ringById = (id: "inN" | "inZ" | "inQ" | "inR") => config.rings.find((r) => r.id === id);

  const sampleButtons = config.samples.map(({ id, tex }) => {
    const isActive = pickedNum.id === id;
    const pickSample = () => setPickedId(id);
    return (
      <motion.button
        key={id}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={pickSample}
        className={lab.toggle({ active: isActive, shape: "block", outlined: true })}
      >
        <MathTex tone={mathToneOn(isActive)} tex={tex} />
      </motion.button>
    );
  });
  const realFill = pickedNum.inR ? "rgba(73,182,198,0.16)" : "transparent";
  const realStrokeWidth = pickedNum.inR ? "3" : "1.5";
  const rationalFill = pickedNum.inQ ? "rgba(235,193,99,0.16)" : "transparent";
  const rationalStrokeWidth = pickedNum.inQ ? "3" : "1.5";
  const integerFill = pickedNum.inZ ? "rgba(104,184,138,0.18)" : "transparent";
  const integerStrokeWidth = pickedNum.inZ ? "3" : "1.5";
  const naturalFill = pickedNum.inN ? "rgba(240,100,73,0.22)" : "transparent";
  const naturalStrokeWidth = pickedNum.inN ? "3" : "1.5";
  const ringTiles = config.rings.map(({ id, sym }) => {
    const isMember = pickedNum[id];
    const membershipTex = `${pickedNum.tex} ${isMember ? "\\in" : "\\notin"} ${sym}`;
    return (
      <div key={id} className={s.ringTile({ ok: isMember })}>
        <MathTex tex={membershipTex} />
      </div>
    );
  });
  return (
    <section className={surface({ padding: "lg", className: "space-y-6" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow()}>{config.layersEyebrow}</span>
          <h2 className={lab.title()}>
            <RichMathText text={config.layersTitle} />
          </h2>
        </div>
        <span className={lab.badge({ tone: "hint" })}>{config.pickHint}</span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {sampleButtons}
      </div>

      <div className={s.layout()}>
        <div className={surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "lg:col-span-7" })}>
          <svg viewBox="0 0 560 270" className="h-auto w-full">
            <rect x="14" y="14" width="532" height="242" rx="28" fill={realFill} stroke="#49B6C6" strokeWidth={realStrokeWidth} />
            <text x="34" y="42" fill={wordInk("#49B6C6")} fontSize="16" fontWeight="bold">{ringById("inR")?.label}</text>
            <rect x="44" y="52" width="472" height="186" rx="24" fill={rationalFill} stroke="#EBC163" strokeWidth={rationalStrokeWidth} />
            <text x="64" y="78" fill={wordInk("#D99B26")} fontSize="16" fontWeight="bold">{ringById("inQ")?.label}</text>
            <rect x="78" y="88" width="404" height="132" rx="20" fill={integerFill} stroke="#68B88A" strokeWidth={integerStrokeWidth} />
            <text x="98" y="114" fill={wordInk("#2E8B57")} fontSize="16" fontWeight="bold">{ringById("inZ")?.label}</text>
            <rect x="116" y="124" width="328" height="78" rx="16" fill={naturalFill} stroke="#F06449" strokeWidth={naturalStrokeWidth} />
            <text x="136" y="150" fill={wordInk("#F06449")} fontSize="16" fontWeight="bold">{ringById("inN")?.label}</text>
            <circle cx={dotX} cy={168} r="22" className="fill-primary" />
            <text x={dotX} y="174" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="bold">
              {pickedNum.label}
            </text>
          </svg>
        </div>

        <div className="space-y-3 lg:col-span-5">
          <div className="grid grid-cols-2 gap-2.5">
            {ringTiles}
          </div>
          <p className={s.note()}>
            <RichMathText text={pickedNum.note} />
          </p>
        </div>
      </div>
    </section>
  );
}
