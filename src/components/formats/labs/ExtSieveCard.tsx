"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { ExtLabConfig } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

export function ExtSieveCard({ sieve }: { sieve: ExtLabConfig["sieve"] }) {
  const [sieveRule, setSieveRule] = useState<"perfect" | "even" | "lt4">("perfect");

  const filtered = sieve.universe.filter((n) => {
    if (sieveRule === "perfect") return n === 6;
    if (sieveRule === "even") return n % 2 === 0;
    return n < 4;
  });

  return (
    <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
          {sieve.eyebrow}
        </span>
        <h2 className="font-display text-2xl font-bold mt-1">
          <RichMathText text={sieve.title} />
        </h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {sieve.rules.map((r) => (
          <motion.button
            key={r.id}
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setSieveRule(r.id)}
            className="rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition-all"
            style={{
              backgroundColor: sieveRule === r.id ? "var(--accent-primary)" : "var(--bg-elevated)",
              color: sieveRule === r.id ? "#fff" : "var(--ink-primary)",
            }}
          >
            {r.label}
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {sieve.universe.map((n) => {
          const pass = filtered.includes(n);
          return (
            <motion.div
              key={n}
              animate={{ scale: pass ? 1.05 : 0.94, opacity: pass ? 1 : 0.38 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className="rounded-xl py-3 text-center font-mono-code font-bold"
              style={{
                backgroundColor: pass
                  ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))"
                  : "var(--bg-canvas)",
                border: `1.5px solid ${pass ? "var(--accent-secondary)" : "var(--border-hairline)"}`,
              }}
            >
              {n}
            </motion.div>
          );
        })}
      </div>

      <div className="paper-inset rounded-2xl p-4 text-sm">
        {sieve.resultPrefix}{" "}
        <strong className="font-mono-code">
          {"{"}{filtered.join(", ")}{"}"}
        </strong>
        {sieveRule === "perfect" && (
          <span className="ml-2 text-xs" style={{ color: "var(--ink-secondary)" }}>
            — {sieve.perfectNote}
          </span>
        )}
      </div>
    </section>
  );
}
