"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { ImportantSetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";

export function NumberLayersCard({ config }: { config: ImportantSetsLabConfig }) {
  const [pickedId, setPickedId] = useState(config.samples[3]?.id ?? config.samples[0]?.id ?? "half");
  const pickedNum = config.samples.find((s) => s.id === pickedId) ?? config.samples[0];
  if (!pickedNum) return null;

  const dotX = pickedNum.inN ? 280 : pickedNum.inZ ? 430 : pickedNum.inQ ? 485 : 515;
  const ringById = (id: "inN" | "inZ" | "inQ" | "inR") => config.rings.find((r) => r.id === id);

  return (
    <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
            {config.layersEyebrow}
          </span>
          <h2 className="font-display text-2xl font-bold mt-1">
            <RichMathText text={config.layersTitle} />
          </h2>
        </div>
        <span className="rounded-full px-3.5 py-1.5 text-xs font-semibold" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-secondary)" }}>
          {config.pickHint}
        </span>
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
              className="rounded-2xl px-4 py-2.5 text-sm font-bold cursor-pointer transition-all"
              style={{
                backgroundColor: active ? "var(--accent-primary)" : "var(--bg-canvas)",
                color: active ? "#fff" : "var(--ink-primary)",
                border: `1.5px solid ${active ? "var(--accent-primary)" : "var(--border-hairline)"}`,
              }}
            >
              <MathTex tex={n.tex} />
            </motion.button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 rounded-2xl p-4" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
          <svg viewBox="0 0 560 270" className="w-full h-auto">
            <rect x="14" y="14" width="532" height="242" rx="28" fill={pickedNum.inR ? "rgba(73,182,198,0.16)" : "transparent"} stroke="#49B6C6" strokeWidth={pickedNum.inR ? "3" : "1.5"} />
            <text x="34" y="42" fill="#49B6C6" fontSize="16" fontWeight="bold">{ringById("inR")?.label ?? "ℝ (Real)"}</text>
            <rect x="44" y="52" width="472" height="186" rx="24" fill={pickedNum.inQ ? "rgba(235,193,99,0.16)" : "transparent"} stroke="#EBC163" strokeWidth={pickedNum.inQ ? "3" : "1.5"} />
            <text x="64" y="78" fill="#D99B26" fontSize="16" fontWeight="bold">{ringById("inQ")?.label ?? "ℚ (Rasional)"}</text>
            <rect x="78" y="88" width="404" height="132" rx="20" fill={pickedNum.inZ ? "rgba(104,184,138,0.18)" : "transparent"} stroke="#68B88A" strokeWidth={pickedNum.inZ ? "3" : "1.5"} />
            <text x="98" y="114" fill="#2E8B57" fontSize="16" fontWeight="bold">{ringById("inZ")?.label ?? "ℤ (Bulat)"}</text>
            <rect x="116" y="124" width="328" height="78" rx="16" fill={pickedNum.inN ? "rgba(240,100,73,0.22)" : "transparent"} stroke="#F06449" strokeWidth={pickedNum.inN ? "3" : "1.5"} />
            <text x="136" y="150" fill="#F06449" fontSize="16" fontWeight="bold">{ringById("inN")?.label ?? "ℕ (Asli)"}</text>
            <circle cx={dotX} cy={168} r="22" fill="var(--accent-primary)" />
            <text x={dotX} y="174" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="bold">
              {pickedNum.label}
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            {config.rings.map((ring) => {
              const ok = pickedNum[ring.id];
              return (
                <div
                  key={ring.id}
                  className="rounded-xl p-3 text-center text-sm font-semibold"
                  style={{
                    backgroundColor: ok ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))" : "var(--bg-canvas)",
                    border: `1px solid ${ok ? "var(--accent-secondary)" : "var(--border-hairline)"}`,
                    color: ok ? "var(--accent-secondary)" : "var(--ink-muted)",
                  }}
                >
                  <MathTex tex={`${pickedNum.tex} ${ok ? "\\in" : "\\notin"} ${ring.sym}`} />
                </div>
              );
            })}
          </div>
          <p className="text-sm leading-relaxed rounded-2xl p-4" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--ink-secondary)" }}>
            <RichMathText text={pickedNum.note} />
          </p>
        </div>
      </div>
    </section>
  );
}
