"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { match } from "ts-pattern";
import type { ImportantSetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { LAB_BADGES } from "./lab-looks";
import { lab } from "./lab.styles";
import { numberLayers as s } from "./NumberLayersCard.styles";
import { wordInk } from "./word-ink";
import type { ImportantSetsSample } from "@/data/schema/interactive-items";

const TAP_SHRINK = { scale: 0.95 };

const NUMBER_LAYERS_CARD = {
  card: { className: surface({ padding: "lg", className: "space-y-6" }) },
  samples: { className: "flex flex-wrap gap-2.5" },
  picture: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "lg:col-span-7" }) },
  drawing: { viewBox: "0 0 560 270", className: "h-auto w-full" },
  realRing: { x: "14", y: "14", width: "532", height: "242", rx: "28", stroke: "#49B6C6" },
  realName: { x: "34", y: "42", fill: wordInk("#49B6C6"), fontSize: "16", fontWeight: "bold" },
  rationalRing: { x: "44", y: "52", width: "472", height: "186", rx: "24", stroke: "#EBC163" },
  rationalName: { x: "64", y: "78", fill: wordInk("#D99B26"), fontSize: "16", fontWeight: "bold" },
  integerRing: { x: "78", y: "88", width: "404", height: "132", rx: "20", stroke: "#68B88A" },
  integerName: { x: "98", y: "114", fill: wordInk("#2E8B57"), fontSize: "16", fontWeight: "bold" },
  naturalRing: { x: "116", y: "124", width: "328", height: "78", rx: "16", stroke: "#F06449" },
  naturalName: { x: "136", y: "150", fill: wordInk("#F06449"), fontSize: "16", fontWeight: "bold" },
  sampleDot: { cy: 168, r: "22", className: "fill-primary" },
  sampleLabel: { y: "174", textAnchor: "middle", fill: "#ffffff", fontSize: "15", fontWeight: "bold" },
  sideColumn: { className: "space-y-3 lg:col-span-5" },
  ringGrid: { className: "grid grid-cols-2 gap-2.5" },
} as const;

interface RingPictureProps {
  readonly pickedNum: ImportantSetsSample;
  readonly config: ImportantSetsLabConfig;
}

/** The rings ℕ, ℤ, ℚ and ℝ, with the picked number in its own. */
function RingPicture({ pickedNum, config }: RingPictureProps) {
  const dotX = match(pickedNum)
    .with({ inN: true }, () => 280)
    .with({ inZ: true }, () => 430)
    .with({ inQ: true }, () => 485)
    .otherwise(() => 515);
  const ringById = (id: "inN" | "inZ" | "inQ" | "inR") => config.rings.find((r) => r.id === id);
  const realFill = pickedNum.inR ? "rgba(73,182,198,0.16)" : "transparent";
  const realStrokeWidth = pickedNum.inR ? "3" : "1.5";
  const rationalFill = pickedNum.inQ ? "rgba(235,193,99,0.16)" : "transparent";
  const rationalStrokeWidth = pickedNum.inQ ? "3" : "1.5";
  const integerFill = pickedNum.inZ ? "rgba(104,184,138,0.18)" : "transparent";
  const integerStrokeWidth = pickedNum.inZ ? "3" : "1.5";
  const naturalFill = pickedNum.inN ? "rgba(240,100,73,0.22)" : "transparent";
  const naturalStrokeWidth = pickedNum.inN ? "3" : "1.5";
  return (
    <div {...NUMBER_LAYERS_CARD.picture}>
      <svg {...NUMBER_LAYERS_CARD.drawing}>
        <rect {...NUMBER_LAYERS_CARD.realRing} fill={realFill} strokeWidth={realStrokeWidth} />
        <text {...NUMBER_LAYERS_CARD.realName}>{ringById("inR")?.label}</text>
        <rect {...NUMBER_LAYERS_CARD.rationalRing} fill={rationalFill} strokeWidth={rationalStrokeWidth} />
        <text {...NUMBER_LAYERS_CARD.rationalName}>{ringById("inQ")?.label}</text>
        <rect {...NUMBER_LAYERS_CARD.integerRing} fill={integerFill} strokeWidth={integerStrokeWidth} />
        <text {...NUMBER_LAYERS_CARD.integerName}>{ringById("inZ")?.label}</text>
        <rect {...NUMBER_LAYERS_CARD.naturalRing} fill={naturalFill} strokeWidth={naturalStrokeWidth} />
        <text {...NUMBER_LAYERS_CARD.naturalName}>{ringById("inN")?.label}</text>
        <circle cx={dotX} {...NUMBER_LAYERS_CARD.sampleDot} />
        <text x={dotX} {...NUMBER_LAYERS_CARD.sampleLabel}>
          {pickedNum.label}
        </text>
      </svg>
    </div>
  );
}

export function NumberLayersCard({ config }: { readonly config: ImportantSetsLabConfig }) {
  const [pickedId, setPickedId] = useState(config.samples[3]?.id ?? config.samples[0]?.id ?? "half");
  const pickedNum = config.samples.find(({ id }) => id === pickedId) ?? config.samples[0];
  if (!pickedNum) return null;

  const sampleButtons = config.samples.map(({ id, tex }) => {
    const isActive = pickedNum.id === id;
    const pickSample = () => setPickedId(id);
    const sampleButtonClassName = lab.toggle({ active: isActive, shape: "block", outlined: true });
    return (
      <motion.button key={id} type={BUTTON_TYPE} whileTap={TAP_SHRINK} onClick={pickSample} className={sampleButtonClassName}>
        <MathTex tone={mathToneOn(isActive)} tex={tex} />
      </motion.button>
    );
  });

  const ringTiles = config.rings.map(({ id, sym }) => {
    const isMember = pickedNum[id];
    const membershipTex = `${pickedNum.tex} ${isMember ? "\\in" : "\\notin"} ${sym}`;
    return <FormulaBox key={id} className={s.ringTile({ ok: isMember })} tex={membershipTex} />;
  });
  return (
    <section {...NUMBER_LAYERS_CARD.card}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={config.layersEyebrow} title={config.layersTitle} look={lab.eyebrow()} />
        <span className={LAB_BADGES.hint}>{config.pickHint}</span>
      </div>

      <div {...NUMBER_LAYERS_CARD.samples}>{sampleButtons}</div>

      <div className={s.layout()}>
        <RingPicture pickedNum={pickedNum} config={config} />

        <div {...NUMBER_LAYERS_CARD.sideColumn}>
          <div {...NUMBER_LAYERS_CARD.ringGrid}>{ringTiles}</div>
          <RichLine className={s.note()} text={pickedNum.note} />
        </div>
      </div>
    </section>
  );
}
