"use client";

import React, { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ExtLabConfig, LabChallengeConfig } from "@/data/topic-schema";
import { Extensionality3DVessels } from "./Extensionality3DVessels";
import { ExtVesselCard } from "./ExtVesselCard";
import { ExtSieveCard } from "./ExtSieveCard";
import { LabChallengeCard } from "./LabChallengeCard";

export function ExtensionalityLabs({
  config,
  challenge,
}: {
  config?: ExtLabConfig;
  challenge?: LabChallengeConfig;
}) {
  const [labelMode, setLabelMode] = useState<"spice" | "number">("spice");
  const [listA, setListA] = useState<string[]>(["1", "2", "3"]);
  const [listB, setListB] = useState<string[]>(["3", "1", "2", "1"]);
  const [dupFlash, setDupFlash] = useState<string | null>(null);
  const flashIdRef = useRef(0);

  const getName = useCallback(
    (id: string) => {
      const found = config?.items.find((i) => i.id === id);
      if (!found) return id;
      return labelMode === "spice" ? found.spice : found.label;
    },
    [config, labelMode]
  );

  if (!config) return null;

  const setA = Array.from(new Set(listA)).sort();
  const setB = Array.from(new Set(listB)).sort();
  const isEqual = setA.length === setB.length && setA.every((v, i) => v === setB[i]);
  const onlyInA = setA.filter((x) => !setB.includes(x));
  const onlyInB = setB.filter((x) => !setA.includes(x));

  function toggleItem(which: "A" | "B", id: string) {
    const updater = (prev: string[]) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    (which === "A" ? setListA : setListB)(updater);
  }

  function addDuplicate(which: "A" | "B") {
    const target = which === "A" ? listA : listB;
    if (target.length === 0) return;
    (which === "A" ? setListA : setListB)((prev) => [...prev, target[0]]);
    flashIdRef.current += 1;
    setDupFlash(`${which}-${target[0]}-${flashIdRef.current}`);
    setTimeout(() => setDupFlash(null), 1400);
  }

  function shuffleList(which: "A" | "B") {
    (which === "A" ? setListA : setListB)((arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
  }

  return (
    <div className="space-y-10">
      <section className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
              {config.vesselEyebrow}
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">{config.vesselTitle}</h2>
          </div>

          <div className="flex items-center gap-1.5 rounded-full p-1" style={{ backgroundColor: "var(--bg-elevated)" }}>
            {(["spice", "number"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setLabelMode(m)}
                className="rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-all"
                style={{ backgroundColor: labelMode === m ? "var(--bg-surface)" : "transparent" }}
              >
                {config.modeLabels[m]}
              </button>
            ))}
          </div>
        </div>

        <Extensionality3DVessels uniqueA={setA} uniqueB={setB} getName={getName} vesselPrefix={config.vesselPrefix} />

        <motion.div
          layout
          className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: isEqual
              ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))"
              : "color-mix(in srgb, var(--accent-primary) 14%, var(--bg-surface))",
            border: `1px solid ${isEqual ? "var(--accent-secondary)" : "var(--accent-primary)"}`,
          }}
        >
          <div className="flex items-center gap-2.5">
            {isEqual ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: "var(--accent-secondary)" }} />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0" style={{ color: "var(--accent-primary)" }} />
            )}
            <div className="text-sm font-semibold">
              {isEqual ? config.equalMessage : config.diffMessage}
              {!isEqual && (
                <span className="font-normal ml-1.5" style={{ color: "var(--ink-secondary)" }}>
                  {onlyInA.length > 0 && `${config.onlyInAPrefix} ${onlyInA.map(getName).join(", ")}. `}
                  {onlyInB.length > 0 && `${config.onlyInBPrefix} ${onlyInB.map(getName).join(", ")}.`}
                </span>
              )}
            </div>
          </div>
          {dupFlash && (
            <span className="text-xs font-semibold animate-pulse" style={{ color: "var(--accent-gold)" }}>
              {config.dupFlashMessage}
            </span>
          )}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(["A", "B"] as const).map((w) => (
            <ExtVesselCard
              key={w} which={w} list={w === "A" ? listA : listB} unique={w === "A" ? setA : setB}
              isEqual={isEqual} labelMode={labelMode} config={config} getName={getName}
              onShuffle={() => shuffleList(w)} onDuplicate={() => addDuplicate(w)}
              onClear={() => (w === "A" ? setListA : setListB)([])}
              onToggleItem={(id) => toggleItem(w, id)}
            />
          ))}
        </div>
      </section>

      <ExtSieveCard sieve={config.sieve} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
