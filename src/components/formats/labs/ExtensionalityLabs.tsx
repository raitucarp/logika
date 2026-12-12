"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { MathTex } from "@/components/MathTex";
import { Extensionality3DVessels } from "./Extensionality3DVessels";
import { EXT_ITEMS, ExtVesselCard } from "./ExtVesselCard";
import { ExtSieveCard } from "./ExtSieveCard";
import { LabChallengeCard } from "./LabChallengeCard";

export function ExtensionalityLabs() {
  const [labelMode, setLabelMode] = useState<"spice" | "number">("spice");
  const [listA, setListA] = useState<string[]>(["1", "2", "3"]);
  const [listB, setListB] = useState<string[]>(["3", "1", "2", "1"]);
  const [dupFlash, setDupFlash] = useState<string | null>(null);

  const setA = Array.from(new Set(listA)).sort();
  const setB = Array.from(new Set(listB)).sort();
  const isEqual = setA.length === setB.length && setA.every((v, i) => v === setB[i]);
  const onlyInA = setA.filter((x) => !setB.includes(x));
  const onlyInB = setB.filter((x) => !setA.includes(x));

  const getName = (id: string) => {
    const found = EXT_ITEMS.find((i) => i.id === id);
    if (!found) return id;
    return labelMode === "spice" ? found.spice : found.label;
  };

  function toggleItem(which: "A" | "B", id: string) {
    const updater = (prev: string[]) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    (which === "A" ? setListA : setListB)(updater);
  }

  function addDuplicate(which: "A" | "B") {
    const target = which === "A" ? listA : listB;
    if (target.length === 0) return;
    (which === "A" ? setListA : setListB)((prev) => [...prev, target[0]]);
    setDupFlash(`${which}-${target[0]}-${Date.now()}`);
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
              Percobaan 1 · Bandingkan Dua Wadah
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">
              Uji Sendiri: Apakah Urutan & Pengulangan Mengubah Isi?
            </h2>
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
                {m === "spice" ? "Rempah" : "Angka 1–6"}
              </button>
            ))}
          </div>
        </div>

        <Extensionality3DVessels uniqueA={setA} uniqueB={setB} getName={getName} />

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
              {isEqual ? "A = B · Keduanya satu himpunan yang sama persis!" : "A ≠ B · Ada unsur pembeda di antara kedua wadah:"}
              {!isEqual && (
                <span className="font-normal ml-1.5" style={{ color: "var(--ink-secondary)" }}>
                  {onlyInA.length > 0 && `Hanya di A: ${onlyInA.map(getName).join(", ")}. `}
                  {onlyInB.length > 0 && `Hanya di B: ${onlyInB.map(getName).join(", ")}.`}
                </span>
              )}
            </div>
          </div>
          {dupFlash && (
            <span className="text-xs font-semibold animate-pulse" style={{ color: "var(--accent-gold)" }}>
              Duplikat ditambahkan — tetapi anggota unik tetap sama!
            </span>
          )}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(["A", "B"] as const).map((w) => (
            <ExtVesselCard
              key={w} which={w} list={w === "A" ? listA : listB} unique={w === "A" ? setA : setB}
              isEqual={isEqual} labelMode={labelMode} getName={getName}
              onShuffle={() => shuffleList(w)} onDuplicate={() => addDuplicate(w)}
              onClear={() => (w === "A" ? setListA : setListB)([])}
              onToggleItem={(id) => toggleItem(w, id)}
            />
          ))}
        </div>
      </section>

      <ExtSieveCard />

      <LabChallengeCard
        kicker="Tantangan Singkat (+30 Poin)"
        title="Mengapa Hanya Ada Satu Himpunan Kosong?"
        prompt={<>Bayangkan dua himpunan <MathTex tex="A" /> dan <MathTex tex="B" /> yang sama-sama tidak memiliki satu pun anggota. Alasan manakah yang paling tepat untuk menyimpulkan <MathTex tex="A = B" />?</>}
        options={[
          { id: "opt1", text: "Karena para ahli matematika sepakat melarang penulisan simbol ∅ lebih dari satu kali dalam satu halaman.", ok: false },
          { id: "opt2", text: "Karena tidak ada satu pun anggota di A yang absen di B, maupun anggota di B yang absen di A.", ok: true },
          { id: "opt3", text: "Karena setiap himpunan kosong selalu menyimpan angka nol (0) sebagai penanda bahwa isinya telah habis.", ok: false },
        ]}
        challengeId="chal-empty-unique"
        challengeTitle="Bukti Ketunggalan Himpunan Kosong"
        successNote={<><strong>Tepat sekali!</strong> Untuk membuktikan dua himpunan berbeda, kita perlu minimal satu anggota pembeda. Karena keduanya kosong, anggota pembeda itu mustahil ada—sehingga keduanya pasti satu himpunan kosong yang tunggal.</>}
        wrongHint="Belum tepat — coba ingat lagi syarat dua arah kesamaan himpunan: adakah benda yang bisa membedakan A dan B?"
      />
    </div>
  );
}
