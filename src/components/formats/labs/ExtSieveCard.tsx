"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { ExtLabConfig } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { extSieve as s } from "./ExtSieveCard.styles";

export function ExtSieveCard({ sieve }: { sieve: ExtLabConfig["sieve"] }) {
  const [sieveRule, setSieveRule] = useState<"perfect" | "even" | "lt4">("perfect");

  const filtered = sieve.universe.filter((n) => {
    if (sieveRule === "perfect") return n === 6;
    if (sieveRule === "even") return n % 2 === 0;
    return n < 4;
  });

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{sieve.eyebrow}</span>
        <h2 className={lab.title()}>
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
            className={lab.toggle({ active: sieveRule === r.id, shape: "pill" })}
          >
            {r.label}
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {sieve.universe.map((n) => {
          const pass = filtered.includes(n);
          return (
            <motion.div
              key={n}
              animate={{ scale: pass ? 1.05 : 0.94, opacity: pass ? 1 : 0.38 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className={s.cell({ pass })}
            >
              {n}
            </motion.div>
          );
        })}
      </div>

      <div className={surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-sm" })}>
        {sieve.resultPrefix}{" "}
        <strong className="font-mono-code">
          {"{"}{filtered.join(", ")}{"}"}
        </strong>
        {sieveRule === "perfect" && (
          <span className="ml-2 text-xs text-ink-soft">— {sieve.perfectNote}</span>
        )}
      </div>
    </section>
  );
}
