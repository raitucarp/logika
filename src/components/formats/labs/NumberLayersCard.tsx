"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { ImportantSetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { numberLayers as s } from "./NumberLayersCard.styles";

export function NumberLayersCard({ config }: { config: ImportantSetsLabConfig }) {
  const [pickedId, setPickedId] = useState(config.samples[3]?.id ?? config.samples[0]?.id ?? "half");
  const pickedNum = config.samples.find((s) => s.id === pickedId) ?? config.samples[0];
  if (!pickedNum) return null;

  const dotX = pickedNum.inN ? 280 : pickedNum.inZ ? 430 : pickedNum.inQ ? 485 : 515;
  const ringById = (id: "inN" | "inZ" | "inQ" | "inR") => config.rings.find((r) => r.id === id);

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
        {config.samples.map((n) => {
          const active = pickedNum.id === n.id;
          return (
            <motion.button
              key={n.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setPickedId(n.id)}
              className={lab.toggle({ active, shape: "block", outlined: true })}
            >
              <MathTex tex={n.tex} />
            </motion.button>
          );
        })}
      </div>

      <div className={s.layout()}>
        <div className={surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "lg:col-span-7" })}>
          <svg viewBox="0 0 560 270" className="h-auto w-full">
            <rect x="14" y="14" width="532" height="242" rx="28" fill={pickedNum.inR ? "rgba(73,182,198,0.16)" : "transparent"} stroke="#49B6C6" strokeWidth={pickedNum.inR ? "3" : "1.5"} />
            <text x="34" y="42" fill="#49B6C6" fontSize="16" fontWeight="bold">{ringById("inR")?.label}</text>
            <rect x="44" y="52" width="472" height="186" rx="24" fill={pickedNum.inQ ? "rgba(235,193,99,0.16)" : "transparent"} stroke="#EBC163" strokeWidth={pickedNum.inQ ? "3" : "1.5"} />
            <text x="64" y="78" fill="#D99B26" fontSize="16" fontWeight="bold">{ringById("inQ")?.label}</text>
            <rect x="78" y="88" width="404" height="132" rx="20" fill={pickedNum.inZ ? "rgba(104,184,138,0.18)" : "transparent"} stroke="#68B88A" strokeWidth={pickedNum.inZ ? "3" : "1.5"} />
            <text x="98" y="114" fill="#2E8B57" fontSize="16" fontWeight="bold">{ringById("inZ")?.label}</text>
            <rect x="116" y="124" width="328" height="78" rx="16" fill={pickedNum.inN ? "rgba(240,100,73,0.22)" : "transparent"} stroke="#F06449" strokeWidth={pickedNum.inN ? "3" : "1.5"} />
            <text x="136" y="150" fill="#F06449" fontSize="16" fontWeight="bold">{ringById("inN")?.label}</text>
            <circle cx={dotX} cy={168} r="22" className="fill-primary" />
            <text x={dotX} y="174" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="bold">
              {pickedNum.label}
            </text>
          </svg>
        </div>

        <div className="space-y-3 lg:col-span-5">
          <div className="grid grid-cols-2 gap-2.5">
            {config.rings.map((ring) => {
              const ok = pickedNum[ring.id];
              return (
                <div key={ring.id} className={s.ringTile({ ok })}>
                  <MathTex tex={`${pickedNum.tex} ${ok ? "\\in" : "\\notin"} ${ring.sym}`} />
                </div>
              );
            })}
          </div>
          <p className={s.note()}>
            <RichMathText text={pickedNum.note} />
          </p>
        </div>
      </div>
    </section>
  );
}
