"use client";

import React, { useState } from "react";
import { GiWrench } from "react-icons/gi";
import { PiCheckSquareFill, PiSquareDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { Assembly3DStage } from "@/components/Assembly3DStage";
import { AlmanacProgress } from "@/components/ui/primitives";
import { AssemblyDiagramSvg } from "./AssemblyDiagramSvg";

export function AssemblyFormat({ topic }: { topic: TopicContent }) {
  const { assembly } = topic;
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  function toggleStep(num: number) {
    setCheckedSteps((prev) => (prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]));
  }

  const allDone = checkedSteps.length === assembly.steps.length;
  const pct = Math.round((checkedSteps.length / assembly.steps.length) * 100);
  const stageVariant =
    topic.slug === "ekstensionalitas"
      ? "spice-tray"
      : topic.slug === "himpunan-bagian"
      ? "lotus-nest"
      : topic.slug === "himpunan-penting"
      ? "bamboo-beads"
      : "twin-ponds";

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-8">
      <header className="paper-card rounded-3xl p-6 sm:p-8 editorial-grid-bg space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono-code font-bold text-white" style={{ backgroundColor: "var(--accent-primary)" }}>
              <GiWrench className="h-3.5 w-3.5" /> PANDUAN RAKIT & BEDAH · {assembly.serialCode}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight mt-3">{assembly.productName}</h1>
            <p className="text-sm sm:text-base mt-1" style={{ color: "var(--ink-secondary)" }}>{assembly.productSubtitle}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="paper-inset rounded-xl px-3.5 py-2 text-right text-xs">
              <div>Tingkat: <strong>{assembly.difficulty}</strong> · <strong>{assembly.estimatedMinutes} mnt</strong></div>
            </div>
            <button
              type="button"
              onClick={() => setCheckedSteps(allDone ? [] : assembly.steps.map((s) => s.stepNumber))}
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: "var(--accent-secondary)" }}
            >
              {allDone ? "Bedah & Pisahkan Bagian" : "Rakit Semua Otomatis"}
            </button>
          </div>
        </div>

        <Assembly3DStage assembledSteps={checkedSteps.length} totalSteps={assembly.steps.length} variant={stageVariant} checkedSteps={checkedSteps} onToggleStep={toggleStep} />

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span>Progres Perakitan & Bedah Objek</span>
            <span>{checkedSteps.length}/{assembly.steps.length} Langkah ({pct}%)</span>
          </div>
          <AlmanacProgress value={pct} barColor="var(--accent-secondary)" />
        </div>
      </header>

      <section className="mt-8 paper-card rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold mb-4">Unsur-Unsur yang Dibedah & Dirakit</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {assembly.partsList.map((part) => (
            <div key={part.code} className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
              <span className="font-mono-code text-xs font-bold" style={{ color: "var(--accent-primary)" }}>[{part.code}] × {part.qty}</span>
              <div className="font-semibold text-sm mt-0.5"><RichMathText text={part.name} /></div>
              <div className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>Jembatan makna: <RichMathText text={part.conceptMatch} /></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 space-y-4">
        {assembly.steps.map((step) => {
          const done = checkedSteps.includes(step.stepNumber);
          return (
            <div
              key={step.stepNumber}
              onClick={() => toggleStep(step.stepNumber)}
              className="paper-card rounded-3xl p-5 sm:p-6 cursor-pointer transition-all"
              style={{ borderColor: done ? "var(--accent-secondary)" : "var(--border-hairline)", opacity: done ? 0.88 : 1 }}
            >
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <AssemblyDiagramSvg stepNumber={step.stepNumber} />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2.5">
                    {done ? <PiCheckSquareFill className="h-5 w-5 shrink-0" style={{ color: "var(--accent-secondary)" }} /> : <PiSquareDuotone className="h-5 w-5 shrink-0" style={{ color: "var(--ink-muted)" }} />}
                    <h3 className={`font-display text-xl font-bold ${done ? "line-through" : ""}`}>Langkah {step.stepNumber}: {step.title}</h3>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}><RichMathText text={step.instruction} /></p>
                  {step.formula && <div className="rounded-xl px-4 py-1.5 inline-block" style={{ backgroundColor: "var(--bg-canvas)" }}><MathTex tex={step.formula} /></div>}
                  <p className="text-xs font-medium" style={{ color: "var(--accent-gold)" }}>Catatan pengamatan: <RichMathText text={step.tip} /></p>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </article>
  );
}
