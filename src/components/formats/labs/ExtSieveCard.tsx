"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { MathTex } from "@/components/MathTex";

const UNIVERSE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const RULES = [
  { id: "perfect", label: "Bilangan Sempurna (jumlah pembagi sejatinya = dirinya)" },
  { id: "lt4", label: "Bilangan kurang dari 4" },
  { id: "even", label: "Bilangan Genap" },
] as const;

export function ExtSieveCard() {
  const [sieveRule, setSieveRule] = useState<"perfect" | "even" | "lt4">("perfect");

  const filtered = UNIVERSE.filter((n) => {
    if (sieveRule === "perfect") return n === 6;
    if (sieveRule === "even") return n % 2 === 0;
    return n < 4;
  });

  return (
    <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
          Percobaan 2 · Saringan Sifat
        </span>
        <h2 className="font-display text-2xl font-bold mt-1">
          Menyaring Angka 1 sampai 10 dengan Aturan <MathTex tex="\Setabs{x}{\phi(x)}" />
        </h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {RULES.map((r) => (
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
        {UNIVERSE.map((n) => {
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
        Yang lolos saringan:{" "}
        <strong className="font-mono-code">
          {"{"}{filtered.join(", ")}{"}"}
        </strong>
        {sieveRule === "perfect" && (
          <span className="ml-2 text-xs" style={{ color: "var(--ink-secondary)" }}>
            — Angka 6 adalah satu-satunya bilangan antara 0 dan 10 yang habis dibagi 1, 2, dan 3 dengan 1 + 2 + 3 = 6!
          </span>
        )}
      </div>
    </section>
  );
}
