"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { MathTex } from "@/components/MathTex";

export function BinaryLoomCard() {
  const [bits, setBits] = useState<string[]>(["0", "1", "0"]);

  return (
    <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
          Eksperimen 2 · Mesin Tenun Untai
        </span>
        <h2 className="font-display text-2xl font-bold mt-1">
          Rangkai Untai di <MathTex tex="\mathbb{B}^*" /> dan Amati <MathTex tex="\operatorname{len}(x)" />
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--ink-secondary)" }}>
          Klik <strong>0</strong> atau <strong>1</strong> untuk menenun untai berhingga. Kosongkan semuanya untuk melihat untai kosong <MathTex tex="\Lambda" /> berpanjang 0.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setBits((prev) => (prev.length < 12 ? [...prev, "0"] : prev))}
          className="rounded-xl px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
          style={{ backgroundColor: "var(--accent-primary)" }}
        >
          + Tambah 0
        </button>
        <button
          type="button"
          onClick={() => setBits((prev) => (prev.length < 12 ? [...prev, "1"] : prev))}
          className="rounded-xl px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
          style={{ backgroundColor: "var(--accent-secondary)" }}
        >
          + Tambah 1
        </button>
        <button
          type="button"
          onClick={() => setBits((prev) => prev.slice(0, -1))}
          className="rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
          style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}
        >
          Hapus Terakhir
        </button>
        <button
          type="button"
          onClick={() => setBits([])}
          className="rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
          style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}
        >
          <Trash2 className="h-3.5 w-3.5" /> Kosongkan ke Λ
        </button>
      </div>

      <div
        className="rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}
      >
        <div>
          <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: "var(--ink-muted)" }}>
            Untai saat ini di 𝔹*
          </div>
          <div className="font-mono-code text-2xl sm:text-3xl font-bold mt-1" style={{ color: "var(--accent-primary)" }}>
            {bits.length === 0 ? "Λ (untai kosong)" : bits.join("")}
          </div>
        </div>
        <div className="rounded-xl px-4 py-2.5 text-sm font-semibold" style={{ backgroundColor: "var(--bg-elevated)" }}>
          <MathTex tex={`\\operatorname{len}(x) = ${bits.length}`} />
        </div>
      </div>
    </section>
  );
}
