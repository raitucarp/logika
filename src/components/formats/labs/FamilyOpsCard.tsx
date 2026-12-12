"use client";

import React, { useState } from "react";
import { MathTex } from "@/components/MathTex";

const FAM_UNIVERSE = ["a", "b", "c", "d", "e"];
const fmtSet = (arr: string[]) => (arr.length === 0 ? "\\emptyset" : `\\{${arr.join(", ")}\\}`);

export function FamilyOpsCard() {
  const [box1, setBox1] = useState<string[]>(["a", "b"]);
  const [box2, setBox2] = useState<string[]>(["a", "d", "e"]);
  const [box3, setBox3] = useState<string[]>(["a", "d"]);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) =>
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const bigUnion = FAM_UNIVERSE.filter((x) => box1.includes(x) || box2.includes(x) || box3.includes(x));
  const bigInter = FAM_UNIVERSE.filter((x) => box1.includes(x) && box2.includes(x) && box3.includes(x));

  return (
    <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
          Eksperimen 2 · Operasi Keluarga Himpunan
        </span>
        <h2 className="font-display text-2xl font-bold mt-1">
          Uji <MathTex tex="\bigcup A" /> dan <MathTex tex="\bigcap A" /> atas Tiga Kotak
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {[
          { name: "B₁", items: box1, set: setBox1 },
          { name: "B₂", items: box2, set: setBox2 },
          { name: "B₃", items: box3, set: setBox3 },
        ].map((box) => (
          <div key={box.name} className="rounded-2xl p-4 space-y-2.5" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
            <div className="text-xs font-bold">Kotak {box.name} ∈ A</div>
            <div className="flex flex-wrap gap-1.5">
              {FAM_UNIVERSE.map((ch) => {
                const on = box.items.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleIn(box.set, ch)}
                    className="rounded-lg px-2.5 py-1 text-xs font-mono-code font-bold cursor-pointer"
                    style={{
                      backgroundColor: on ? "var(--accent-secondary)" : "var(--bg-surface)",
                      color: on ? "#fff" : "var(--ink-secondary)",
                      border: "1px solid var(--border-hairline)",
                    }}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border-hairline)" }}>
          <div className="text-xs font-semibold" style={{ color: "var(--ink-muted)" }}>Gabungan Besar (ada di minimal 1 kotak)</div>
          <div className="mt-1.5"><MathTex tex={`\\bigcup A = ${fmtSet(bigUnion)}`} /></div>
        </div>
        <div className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border-hairline)" }}>
          <div className="text-xs font-semibold" style={{ color: "var(--ink-muted)" }}>Irisan Besar (wajib ada di SEMUA 3 kotak)</div>
          <div className="mt-1.5"><MathTex tex={`\\bigcap A = ${fmtSet(bigInter)}`} /></div>
        </div>
      </div>
    </section>
  );
}
