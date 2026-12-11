"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAtom } from "jotai";
import {
  GiTrophyCup,
  GiCampfire,
  GiShieldEchoes,
  GiSparkles,
  GiPadlock,
  GiOakLeaf,
} from "react-icons/gi";
import {
  PiDownloadSimpleBold,
  PiUploadSimpleBold,
  PiCheckCircleFill,
  PiArrowRightBold,
} from "react-icons/pi";
import { gamificationAtom } from "@/store/atoms";
import {
  BADGE_DEFINITIONS,
  exportProgressJson,
  getRankForXp,
  importProgressJson,
} from "@/lib/gamification";
import { FORMAT_SEQUENCE, getLiveSections, getSectionUrl } from "@/data/catalog";
import { AlmanacProgress } from "@/components/ui/primitives";
import { PoeSkillTreeCanvas } from "@/components/PoeSkillTreeCanvas";

export function SkillTreeView() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const [importStatus, setImportStatus] = useState<string>("");
  const [treeViewMode, setTreeViewMode] = useState<"constellation" | "list">("constellation");

  const rank = getRankForXp(gamification.totalXp);
  const liveSections = getLiveSections();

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
      const text = await file.text();
      const snap = await importProgressJson(text);
      setGamification(snap);
      setImportStatus("Kemajuan belajar berhasil dipulihkan!");
    } catch {
      setImportStatus("Berkas cadangan tidak dapat dibaca.");
    }
  }

  return (
    <div className="space-y-10">
      {/* Top Rank & Points Banner */}
      <div className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
              style={{
                backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)",
                color: "var(--accent-gold)",
              }}
            >
              Gelar {rank.current.emblem} · {rank.current.title}
            </span>
            <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Tersimpan otomatis di perangkat ini
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl sm:text-5xl font-bold">{gamification.totalXp}</span>
            <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Total Poin
            </span>
          </div>

          <div className="space-y-1.5 max-w-lg">
            <div className="flex justify-between text-xs" style={{ color: "var(--ink-secondary)" }}>
              <span>Menuju: {rank.next ? rank.next.title : "Puncak Begawan"}</span>
              <span>{rank.progressPct}%</span>
            </div>
            <AlmanacProgress value={rank.progressPct} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="paper-inset rounded-2xl p-4 text-center">
            <GiCampfire className="h-5 w-5 mx-auto mb-1" style={{ color: "var(--accent-primary)" }} />
            <div className="font-display text-2xl font-bold">{gamification.streakDays}</div>
            <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              Rangkaian Hari
            </div>
          </div>
          <div className="paper-inset rounded-2xl p-4 text-center">
            <GiShieldEchoes className="h-5 w-5 mx-auto mb-1" style={{ color: "var(--accent-secondary)" }} />
            <div className="font-display text-2xl font-bold">{gamification.streakFreezeAvailable}</div>
            <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              Pelindung Hari
            </div>
          </div>
        </div>
      </div>

      {/* Path of Exile 2–Style Radial Constellation Skill Tree */}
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

          <div
            className="inline-flex rounded-full p-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--bg-canvas)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            <button
              type="button"
              onClick={() => setTreeViewMode("constellation")}
              className="rounded-full px-3.5 py-1.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: treeViewMode === "constellation" ? "var(--accent-primary)" : "transparent",
                color: treeViewMode === "constellation" ? "#fff" : "var(--ink-secondary)",
              }}
            >
              Konstelasi
            </button>
            <button
              type="button"
              onClick={() => setTreeViewMode("list")}
              className="rounded-full px-3.5 py-1.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: treeViewMode === "list" ? "var(--accent-primary)" : "transparent",
                color: treeViewMode === "list" ? "#fff" : "var(--ink-secondary)",
              }}
            >
              Daftar Ringkas
            </button>
          </div>
        </div>

        {treeViewMode === "constellation" ? (
          <PoeSkillTreeCanvas />
        ) : (
        <div className="relative pl-6 sm:pl-8 space-y-8 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-[var(--border-strong)]">
          {liveSections.map((sec, sIdx) => {
            const doneForSec = gamification.completedKeys.filter((k) =>
              k.startsWith(`${sec.id}:`)
            );
            const pct = Math.round((doneForSec.length / FORMAT_SEQUENCE.length) * 100);
            return (
              <div key={sec.id} className="relative">
                {/* Tree Node Circle */}
                <span
                  className="absolute -left-[25px] sm:-left-[31px] top-5 flex h-5 w-5 items-center justify-center rounded-full border-2"
                  style={{
                    backgroundColor: pct > 0 ? "var(--accent-secondary)" : "var(--accent-primary)",
                    borderColor: "var(--bg-surface)",
                  }}
                />

                <div
                  className="rounded-2xl p-5"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
                        Cabang {sIdx + 1} · {sec.questName}
                      </span>
                      <h3 className="font-display text-xl font-bold">{sec.title}</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold">
                        {doneForSec.length}/{FORMAT_SEQUENCE.length} Selesai ({pct}%)
                      </span>
                      <Link
                        href={getSectionUrl(sec)}
                        className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white"
                        style={{ backgroundColor: "var(--accent-primary)" }}
                      >
                        Buka <PiArrowRightBold className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
                    {FORMAT_SEQUENCE.map((fmt) => {
                      const done = gamification.completedKeys.includes(`${sec.id}:${fmt.slug}`);
                      return (
                        <Link
                          key={fmt.slug}
                          href={getSectionUrl(sec, fmt.slug)}
                          className="rounded-xl p-2.5 text-center transition-all hover:-translate-y-0.5 flex flex-col items-center justify-between gap-1"
                          style={{
                            backgroundColor: done
                              ? "color-mix(in srgb, var(--accent-secondary) 18%, var(--bg-surface))"
                              : "var(--bg-surface)",
                            border: `1px solid ${
                              done ? "var(--accent-secondary)" : "var(--border-hairline)"
                            }`,
                          }}
                        >
                          <span className="text-[10px] font-bold" style={{ color: done ? "var(--accent-secondary)" : "var(--ink-muted)" }}>
                            {fmt.index}
                          </span>
                          <span className="text-[11px] font-medium leading-tight line-clamp-2">
                            {fmt.shortTitle}
                          </span>
                          {done ? (
                            <PiCheckCircleFill className="h-3.5 w-3.5" style={{ color: "var(--accent-secondary)" }} />
                          ) : (
                            <span className="text-[10px]" style={{ color: "var(--accent-gold)" }}>
                              +{fmt.xp}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="relative opacity-65">
            <span
              className="absolute -left-[25px] sm:-left-[31px] top-4 flex h-5 w-5 items-center justify-center rounded-full border-2"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-strong)" }}
            />
            <div
              className="rounded-2xl p-4 flex items-center gap-3"
              style={{
                backgroundColor: "var(--bg-elevated)",
                border: "1px dashed var(--border-strong)",
              }}
            >
              <GiPadlock className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-sm font-semibold">Cabang 5 & 6: Pasangan Terurut, Produk Kartesius & Paradoks Russell</div>
                <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  Segera menyusul pada pembaruan berikutnya
                </div>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Badges Gallery (9 balanced 3x3 cards!) */}
      <div className="paper-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-5">
          <GiTrophyCup className="h-5 w-5" style={{ color: "var(--accent-gold)" }} />
          <h2 className="font-display text-2xl font-bold">
            Lencana ({gamification.unlockedBadges.length}/{BADGE_DEFINITIONS.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BADGE_DEFINITIONS.map((b) => {
            const unlocked = gamification.unlockedBadges.includes(b.id);
            return (
              <div
                key={b.id}
                className="paper-card rounded-3xl overflow-hidden flex flex-col transition-all"
                style={{
                  borderColor: unlocked ? "var(--accent-gold)" : "var(--border-hairline)",
                }}
              >
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={`/images/badges/${b.id}.webp`}
                    alt={`Ilustrasi lencana ${b.name}`}
                    className={`h-full w-full object-cover art-adaptive ${
                      unlocked ? "" : "grayscale-[45%] opacity-80"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <span
                    className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs"
                    style={{
                      backgroundColor: unlocked
                        ? "var(--accent-gold)"
                        : "rgba(18, 16, 14, 0.72)",
                      color: unlocked ? "#1a1715" : "#f6f0e4",
                    }}
                  >
                    {b.tier}
                  </span>
                  <span
                    className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-xs"
                    style={{
                      backgroundColor: unlocked
                        ? "var(--accent-secondary)"
                        : "rgba(18, 16, 14, 0.72)",
                      color: "#ffffff",
                    }}
                  >
                    {unlocked ? (
                      <GiSparkles className="h-3.5 w-3.5" />
                    ) : (
                      <GiPadlock className="h-3.5 w-3.5" />
                    )}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="font-display font-bold text-base leading-snug">{b.name}</div>
                    <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      {b.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Backup / Restore with Fixed Dark Mode Contrast */}
      <div className="paper-inset rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg">Simpan atau Pindahkan Kemajuan</h3>
          <p className="text-xs mt-1" style={{ color: "var(--ink-secondary)" }}>
            Kamu dapat mengunduh salinan kemajuan belajar untuk dipindahkan ke perangkat lain kapan saja.
          </p>
          {importStatus && (
            <p className="text-xs font-semibold mt-2" style={{ color: "var(--accent-secondary)" }}>
              {importStatus}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--bg-surface)",
              color: "var(--ink-primary)",
            }}
          >
            <PiDownloadSimpleBold className="h-3.5 w-3.5" /> Unduh Cadangan
          </button>
          <label
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:opacity-90"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            <PiUploadSimpleBold className="h-3.5 w-3.5" /> Pulihkan Progres
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
