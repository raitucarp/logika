"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { MathTex } from "@/components/MathTex";
import { PowerSet3DLattice } from "./PowerSet3DLattice";
import { SubsetsPowerCard } from "./SubsetsPowerCard";
import { LabChallengeCard } from "./LabChallengeCard";

function maskLabel(m: number) {
  const items = ["a", "b", "c"].filter((_, i) => m & (1 << i));
  return items.length === 0 ? "∅" : `{${items.join(", ")}}`;
}

export function SubsetsLabs() {
  const [activeMask, setActiveMask] = useState(3);

  return (
    <div className="space-y-10">
      <section className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold tracking-wider" style={{ color: "var(--accent-primary)" }}>
              PERCOBAAN 1 · KISI 3D HIMPUNAN KUASA ℘({"{a, b, c}"})
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">
              Jelajahi 8 Himpunan Bagian yang Saling Terhubung
            </h2>
          </div>
          <span className="rounded-full px-3.5 py-1 text-xs font-mono-code font-bold" style={{ backgroundColor: "var(--bg-elevated)" }}>
            Pilihan: {maskLabel(activeMask)}
          </span>
        </div>

        <PowerSet3DLattice activeMask={activeMask} />

        <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
          Klik salah satu dari 8 laci di bawah ini: titik oranye adalah himpunan pilihanmu, sedangkan semua titik hijau di bawahnya adalah himpunan bagian yang termuat di dalamnya!
        </p>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((m) => (
            <motion.button
              key={m}
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => setActiveMask(m)}
              className="rounded-xl py-2.5 text-xs font-mono-code font-bold cursor-pointer transition-all"
              style={{
                backgroundColor: activeMask === m ? "var(--accent-primary)" : "var(--bg-elevated)",
                color: activeMask === m ? "#fff" : "var(--ink-primary)",
              }}
            >
              {maskLabel(m)}
            </motion.button>
          ))}
        </div>
      </section>

      <SubsetsPowerCard />

      <LabChallengeCard
        kicker="Tantangan Detektif (+30 Poin)"
        title={<>Anggota (<MathTex tex="\in" />) atau Himpunan Bagian (<MathTex tex="\subseteq" />)?</>}
        prompt={<>Perhatikan himpunan <MathTex tex="X = \{0, \{0\}\}" />. Bagaimana hubungan <MathTex tex="\{0\}" /> terhadap <MathTex tex="X" />?</>}
        options={[
          { id: "only-in", text: "Hanya merupakan anggota dari X ({0} ∈ X), bukan himpunan bagian.", ok: false },
          { id: "only-sub", text: "Hanya merupakan himpunan bagian dari X ({0} ⊆ X), bukan anggota.", ok: false },
          { id: "both", text: "Merupakan anggota ({0} ∈ X) sekaligus himpunan bagian ({0} ⊆ X).", ok: true },
        ]}
        challengeId="chal-elem-vs-sub"
        challengeTitle="Detektif Anggota vs Himpunan Bagian"
        successNote={<><strong>Jeli sekali!</strong> Objek <MathTex tex="\{0\}" /> tertulis langsung di dalam <MathTex tex="X" /> (maka <MathTex tex="\{0\} \in X" />), dan satu-satunya isinya yaitu <MathTex tex="0" /> juga hadir di dalam <MathTex tex="X" /> (maka <MathTex tex="\{0\} \subseteq X" />).</>}
        wrongHint="Coba periksa lagi keduanya: apakah {0} duduk langsung di dalam X, dan apakah isi dari {0} juga ada di dalam X?"
      />
    </div>
  );
}
