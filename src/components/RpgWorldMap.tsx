"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useAtomValue } from "jotai";
import { motion } from "framer-motion";
import {
  GiCompass,
  GiPositionMarker,
  GiPadlock,
  GiSparkles,
} from "react-icons/gi";
import {
  PiMagnifyingGlassPlusDuotone,
  PiMagnifyingGlassMinusDuotone,
  PiArrowsCounterClockwiseBold,
  PiArrowRightBold,
  PiCheckCircleFill,
} from "react-icons/pi";
import { OPENLOGIC_PARTS, getSectionUrl, type PartNode } from "@/data/catalog";
import { gamificationAtom } from "@/store/atoms";

const SEA_ROUTES: [string, string][] = [
  ["sfr", "prop"],
  ["prop", "fol"],
  ["fol", "mod"],
  ["fol", "cmp"],
  ["cmp", "tur"],
  ["tur", "inc"],
  ["fol", "sol"],
  ["cmp", "lam"],
  ["prop", "mvl"],
  ["mvl", "nml"],
  ["nml", "aml"],
  ["fol", "int"],
  ["nml", "ctf"],
  ["sfr", "set"],
  ["fol", "prf"],
  ["sfr", "mth"],
  ["prf", "his"],
  ["int", "ref"],
];

export function RpgWorldMap() {
  const gamification = useAtomValue(gamificationAtom);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [selectedPart, setSelectedPart] = useState<PartNode>(OPENLOGIC_PARTS[0]);

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("button, a")) return;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPan({
      x: Math.max(-220, Math.min(220, dragStart.current.panX + dx)),
      y: Math.max(-140, Math.min(140, dragStart.current.panY + dy)),
    });
  }

  function onPointerUp() {
    setDragging(false);
  }

  const partMap = new Map(OPENLOGIC_PARTS.map((p) => [p.id, p]));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Pure Fantasy RPG Cartography Canvas */}
      <div className="lg:col-span-8 paper-card rounded-3xl overflow-hidden relative select-none">
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b"
          style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
        >
          <div className="flex items-center gap-2">
            <GiCompass className="h-4 w-4" style={{ color: "var(--accent-primary)" }} />
            <span className="font-display font-bold text-sm">
              Peta Benua Nalar
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
              className="rounded-lg border p-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              style={{ borderColor: "var(--border-hairline)" }}
              aria-label="Perbesar peta"
            >
              <PiMagnifyingGlassPlusDuotone className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.9, +(z - 0.15).toFixed(2)))}
              className="rounded-lg border p-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              style={{ borderColor: "var(--border-hairline)" }}
              aria-label="Perkecil peta"
            >
              <PiMagnifyingGlassMinusDuotone className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="rounded-lg border p-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              style={{ borderColor: "var(--border-hairline)" }}
              aria-label="Reset posisi peta"
            >
              <PiArrowsCounterClockwiseBold className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className={`relative h-[460px] sm:h-[540px] w-full overflow-hidden ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{
            backgroundColor: "var(--bg-elevated)",
            backgroundImage: "url('/images/site/world-map-parchment.webp')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Warm atmospheric vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 22% 64%, rgba(200, 90, 50, 0.12), color-mix(in srgb, var(--bg-canvas) 54%, transparent))",
            }}
          />

          <div
            className="absolute inset-4 transition-transform duration-150 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
            }}
          >
            {/* Sea & Overland Routes */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full pointer-events-none">
              {SEA_ROUTES.map(([fromId, toId]) => {
                const a = partMap.get(fromId);
                const b = partMap.get(toId);
                if (!a || !b) return null;
                const active = a.status === "live" || b.status === "live";
                return (
                  <line
                    key={`${fromId}-${toId}`}
                    x1={a.mapCoords.x}
                    y1={a.mapCoords.y}
                    x2={b.mapCoords.x}
                    y2={b.mapCoords.y}
                    stroke={active ? "var(--accent-primary)" : "var(--ink-muted)"}
                    strokeWidth={active ? "0.5" : "0.28"}
                    strokeDasharray={active ? "1.2 0.8" : "0.8 1.2"}
                    strokeOpacity={active ? 0.9 : 0.48}
                  />
                );
              })}
            </svg>

            {/* 19 Fantasy Realm Markers (no duplicate numbers!) */}
            {OPENLOGIC_PARTS.map((part) => {
              const isLive = part.status === "live";
              const isSelected = selectedPart.id === part.id;
              return (
                <motion.button
                  key={part.id}
                  type="button"
                  whileHover={{ scale: 1.14 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedPart(part)}
                  style={{
                    left: `${part.mapCoords.x}%`,
                    top: `${part.mapCoords.y}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none cursor-pointer"
                >
                  <div className="relative flex flex-col items-center">
                    {isLive && (
                      <span
                        className="absolute -inset-2 rounded-full animate-ping opacity-35"
                        style={{ backgroundColor: "var(--accent-primary)" }}
                      />
                    )}
                    <span
                      className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 shadow-md transition-all"
                      style={{
                        backgroundColor: isLive
                          ? "var(--accent-primary)"
                          : isSelected
                          ? "var(--accent-secondary)"
                          : "var(--bg-surface)",
                        borderColor: isSelected
                          ? "var(--accent-gold)"
                          : isLive
                          ? "#fff"
                          : "var(--border-strong)",
                        color: isLive || isSelected ? "#fff" : "var(--ink-primary)",
                      }}
                    >
                      {isLive ? (
                        <GiPositionMarker className="h-4 w-4" />
                      ) : (
                        <span className="text-[11px] font-bold">{part.order}</span>
                      )}
                    </span>
                    <span
                      className="mt-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs"
                      style={{
                        backgroundColor: "color-mix(in srgb, var(--bg-surface) 94%, transparent)",
                        color: isLive || isSelected ? "var(--ink-primary)" : "var(--ink-secondary)",
                        border: `1px solid ${isSelected ? "var(--accent-gold)" : "var(--border-hairline)"}`,
                      }}
                    >
                      {part.title}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Map Legend */}
          <div
            className="absolute bottom-3 left-3 flex items-center gap-3 rounded-full px-3.5 py-1.5 text-[11px] backdrop-blur-md"
            style={{
              backgroundColor: "color-mix(in srgb, var(--bg-surface) 90%, transparent)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            <span className="flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--accent-primary)" }} />
              Gerbang Terbuka
            </span>
            <span className="flex items-center gap-1.5" style={{ color: "var(--ink-muted)" }}>
              <span className="h-2.5 w-2.5 rounded-full border" style={{ borderColor: "var(--border-strong)" }} />
              Wilayah Berkabut
            </span>
          </div>
        </div>
      </div>

      {/* Selected Realm Detail Panel */}
      <motion.div
        key={selectedPart.id}
        initial={{ opacity: 0.7, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="lg:col-span-4 paper-card ambient-surface-gradient rounded-3xl p-6 space-y-5"
      >
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
            style={{
              backgroundColor:
                selectedPart.status === "live"
                  ? "color-mix(in srgb, var(--accent-secondary) 16%, transparent)"
                  : "var(--bg-elevated)",
              color:
                selectedPart.status === "live" ? "var(--accent-secondary)" : "var(--ink-muted)",
            }}
          >
            {selectedPart.status === "live" ? (
              <>
                <GiSparkles className="h-3 w-3" /> Wilayah Terbuka · Tahap {selectedPart.order}
              </>
            ) : (
              <>
                <GiPadlock className="h-3 w-3" /> Wilayah Berkabut · Tahap {selectedPart.order}
              </>
            )}
          </span>
          <h3 className="font-display text-2xl font-bold mt-2">{selectedPart.realmName}</h3>
          <p className="text-xs font-semibold mt-0.5" style={{ color: "var(--accent-primary)" }}>
            {selectedPart.title}
          </p>
        </div>

        <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {selectedPart.description}
        </p>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="paper-inset rounded-2xl p-3">
            <div style={{ color: "var(--ink-muted)" }}>Lanskap</div>
            <div className="font-semibold mt-0.5">{selectedPart.biome}</div>
          </div>
          <div className="paper-inset rounded-2xl p-3">
            <div style={{ color: "var(--ink-muted)" }}>Cakupan</div>
            <div className="font-semibold mt-0.5">
              {selectedPart.chapterCount} Bab · {selectedPart.sectionCount} Pokok
            </div>
          </div>
        </div>

        {selectedPart.status === "live" ? (
          <div className="space-y-3 pt-2 border-t" style={{ borderColor: "var(--border-hairline)" }}>
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Misi Siap Dijelajahi
            </div>
            {selectedPart.chapters
              .flatMap((c) => c.sections)
              .filter((s) => s.status === "live")
              .map((sec) => {
                const doneCount = gamification.completedKeys.filter((k) =>
                  k.startsWith(`${sec.id}:`)
                ).length;
                return (
                  <Link
                    key={sec.id}
                    href={getSectionUrl(sec)}
                    className="block rounded-2xl p-4 transition-all hover:-translate-y-0.5"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      border: "1px solid var(--border-hairline)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
                          {sec.questName}
                        </div>
                        <div className="font-display font-bold text-base mt-0.5">{sec.title}</div>
                      </div>
                      <PiArrowRightBold className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs" style={{ color: "var(--ink-muted)" }}>
                      <span className="flex items-center gap-1">
                        <PiCheckCircleFill className="h-3.5 w-3.5" style={{ color: "var(--accent-secondary)" }} />
                        {doneCount}/16 Selesai
                      </span>
                      <span>Hingga {sec.estimatedTotalXp} Poin</span>
                    </div>
                  </Link>
                );
              })}

            <Link
              href={`/${selectedPart.slug}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: "var(--accent-primary)" }}
            >
              Masuki {selectedPart.title}
              <PiArrowRightBold className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="paper-inset rounded-2xl p-4 text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            Kabut masih menyelimuti wilayah ini dan akan terbuka secara bertahap. Mulailah perjalanan dari{" "}
            <button
              type="button"
              onClick={() => setSelectedPart(OPENLOGIC_PARTS[0])}
              className="underline font-semibold cursor-pointer"
              style={{ color: "var(--accent-primary)" }}
            >
              Pesisir Himpunan Awal
            </button>
            .
          </div>
        )}
      </motion.div>
    </div>
  );
}
