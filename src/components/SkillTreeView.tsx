"use client";

import React, { useState } from "react";
import { useAtom } from "jotai";
import { GiOakLeaf } from "react-icons/gi";
import { PiDownloadSimpleBold, PiUploadSimpleBold } from "react-icons/pi";
import { gamificationAtom } from "@/store/atoms";
import { exportProgressJson, importProgressJson } from "@/lib/gamification";
import { PoeSkillTreeCanvas } from "@/components/PoeSkillTreeCanvas";
import { RankBanner } from "./profile/RankBanner";
import { CompactSkillList } from "./profile/CompactSkillList";
import { BadgesGallery } from "./profile/BadgesGallery";

export function SkillTreeView() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const [importStatus, setImportStatus] = useState("");
  const [treeViewMode, setTreeViewMode] = useState<"constellation" | "list">("constellation");

  async function handleExport() {
    const json = await exportProgressJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logika-progres-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const snap = await importProgressJson(await file.text());
      setGamification(snap);
      setImportStatus("Kemajuan belajar berhasil dipulihkan!");
    } catch {
      setImportStatus("Berkas cadangan tidak dapat dibaca.");
    }
  }

  return (
    <div className="space-y-10">
      <RankBanner gamification={gamification} />

      <div className="paper-card rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <GiOakLeaf className="h-5 w-5" style={{ color: "var(--accent-primary)" }} />
              <h2 className="font-display text-2xl font-bold">Pohon Kemahiran</h2>
            </div>
            <p className="text-sm max-w-2xl" style={{ color: "var(--ink-secondary)" }}>
              Setiap simpul topik memancar dari Inti Nalar menuju cabang-cabang format belajar. Geser, perbesar, dan klik simpul mana saja untuk langsung melompat ke materinya.
            </p>
          </div>
          <div className="inline-flex rounded-full p-1 text-xs font-semibold" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
            {(["constellation", "list"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTreeViewMode(m)}
                className="rounded-full px-3.5 py-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: treeViewMode === m ? "var(--accent-primary)" : "transparent",
                  color: treeViewMode === m ? "#fff" : "var(--ink-secondary)",
                }}
              >
                {m === "constellation" ? "Konstelasi" : "Daftar Ringkas"}
              </button>
            ))}
          </div>
        </div>

        {treeViewMode === "constellation" ? (
          <PoeSkillTreeCanvas />
        ) : (
          <CompactSkillList completedKeys={gamification.completedKeys} />
        )}
      </div>

      <BadgesGallery unlockedBadges={gamification.unlockedBadges} />

      <div className="paper-inset rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg">Simpan atau Pindahkan Kemajuan</h3>
          <p className="text-xs mt-1" style={{ color: "var(--ink-secondary)" }}>
            Kamu dapat mengunduh salinan kemajuan belajar untuk dipindahkan ke perangkat lain kapan saja.
          </p>
          {importStatus && <p className="text-xs font-semibold mt-2" style={{ color: "var(--accent-secondary)" }}>{importStatus}</p>}
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)", color: "var(--ink-primary)" }}
          >
            <PiDownloadSimpleBold className="h-3.5 w-3.5" /> Unduh Cadangan
          </button>
          <label className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:opacity-90" style={{ backgroundColor: "var(--accent-primary)" }}>
            <PiUploadSimpleBold className="h-3.5 w-3.5" /> Pulihkan Progres
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
