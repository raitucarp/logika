"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { match } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { LAB_BADGES } from "./lab-looks";
import { lab } from "./lab.styles";
import { numberLayers as numberLayersStyles } from "./NumberLayersCard.styles";
import { wordInk } from "./word-ink";
import type { ImportantSetsSample } from "@/data/schema/set-lab-configurations";
import { constant } from "lodash-es";
import type {
  NumberLayersCardProps,
  RenderRingTileInput,
  Ring,
  RingByIdId,
  RingPictureProps,
} from "./number-layers-card-types";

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

/** The rings ℕ, ℤ, ℚ and ℝ, with the picked number in its own. */
function RingPicture({ pickedNumber, configuration }: RingPictureProps) {
  const dotX = match(pickedNumber)
    .with({ isNatural: true }, constant(280))
    .with({ isInteger: true }, constant(430))
    .with({ isRational: true }, constant(485))
    .otherwise(constant(515));
  const ringById = (id: RingByIdId) => {
    const isRequestedRing = (ring: Ring) => ring.id === id;
    return configuration.rings.find(isRequestedRing);
  };
  const realFill = pickedNumber.isReal ? "rgba(73,182,198,0.16)" : "transparent";
  const realStrokeWidth = pickedNumber.isReal ? "3" : "1.5";
  const rationalFill = pickedNumber.isRational ? "rgba(235,193,99,0.16)" : "transparent";
  const rationalStrokeWidth = pickedNumber.isRational ? "3" : "1.5";
  const integerFill = pickedNumber.isInteger ? "rgba(104,184,138,0.18)" : "transparent";
  const integerStrokeWidth = pickedNumber.isInteger ? "3" : "1.5";
  const naturalFill = pickedNumber.isNatural ? "rgba(240,100,73,0.22)" : "transparent";
  const naturalStrokeWidth = pickedNumber.isNatural ? "3" : "1.5";
  return (
    <div {...NUMBER_LAYERS_CARD.picture}>
      <svg {...NUMBER_LAYERS_CARD.drawing}>
        <rect {...NUMBER_LAYERS_CARD.realRing} fill={realFill} strokeWidth={realStrokeWidth} />
        <text {...NUMBER_LAYERS_CARD.realName}>{ringById("isReal")?.label}</text>
        <rect {...NUMBER_LAYERS_CARD.rationalRing} fill={rationalFill} strokeWidth={rationalStrokeWidth} />
        <text {...NUMBER_LAYERS_CARD.rationalName}>{ringById("isRational")?.label}</text>
        <rect {...NUMBER_LAYERS_CARD.integerRing} fill={integerFill} strokeWidth={integerStrokeWidth} />
        <text {...NUMBER_LAYERS_CARD.integerName}>{ringById("isInteger")?.label}</text>
        <rect {...NUMBER_LAYERS_CARD.naturalRing} fill={naturalFill} strokeWidth={naturalStrokeWidth} />
        <text {...NUMBER_LAYERS_CARD.naturalName}>{ringById("isNatural")?.label}</text>
        <circle cx={dotX} {...NUMBER_LAYERS_CARD.sampleDot} />
        <text x={dotX} {...NUMBER_LAYERS_CARD.sampleLabel}>
          {pickedNumber.label}
        </text>
      </svg>
    </div>
  );
}

export function NumberLayersCard({ configuration }: NumberLayersCardProps) {
  const [pickedId, setPickedId] = useState(configuration.samples[3]?.id ?? configuration.samples[0]?.id ?? "half");
  const isPickedSample = ({ id }: ImportantSetsSample) => id === pickedId;
  const pickedNumber = configuration.samples.find(isPickedSample) ?? configuration.samples[0];
  if (!pickedNumber) return null;
  const renderSampleButton = ({ id, tex }: ImportantSetsSample) => {
    const isActive = pickedNumber.id === id;
    const pickSample = () => setPickedId(id);
    const sampleButtonClassName = lab.toggle({ active: isActive, shape: "block", outlined: true });
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={pickSample}
        className={sampleButtonClassName}
      >
        <MathTex tone={mathToneOn(isActive)} tex={tex} />
      </motion.button>
    );
  };

  const sampleButtons = configuration.samples.map(renderSampleButton);
  const renderRingTile = ({ id, symbol }: RenderRingTileInput) => {
    const isMember = pickedNumber[id];
    const membershipTex = `${pickedNumber.tex} ${isMember ? "\\in" : "\\notin"} ${symbol}`;
    return <FormulaBox key={id} className={numberLayersStyles.ringTile({ ok: isMember })} tex={membershipTex} />;
  };

  const ringTiles = configuration.rings.map(renderRingTile);
  return (
    <section {...NUMBER_LAYERS_CARD.card}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={configuration.layersEyebrow} title={configuration.layersTitle} look={lab.eyebrow()} />
        <span className={LAB_BADGES.hint}>{configuration.pickHint}</span>
      </div>

      <div {...NUMBER_LAYERS_CARD.samples}>{sampleButtons}</div>

      <div className={numberLayersStyles.layout()}>
        <RingPicture pickedNumber={pickedNumber} configuration={configuration} />

        <div {...NUMBER_LAYERS_CARD.sideColumn}>
          <div {...NUMBER_LAYERS_CARD.ringGrid}>{ringTiles}</div>
          <RichLine className={numberLayersStyles.note()} text={pickedNumber.note} />
        </div>
      </div>
    </section>
  );
}
