"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAtom } from "jotai";
import {
  GiTreasureMap,
  GiCompass,
  GiTrophyCup,
  GiCampfire,
  GiSparkles,
} from "react-icons/gi";
import {
  PiSunDuotone,
  PiMoonStarsDuotone,
  PiSlidersHorizontalDuotone,
  PiCaretDownBold,
  PiXBold,
  PiCheckBold,
  PiListBold,
} from "react-icons/pi";
import { AnimatePresence, motion } from "framer-motion";
import {
  gamificationAtom,
  settingsDrawerOpenAtom,
  themeSettingsAtom,
  type FontPresetId,
  type PaletteId,
  type TextScaleId,
} from "@/store/atoms";
import { getAllSectionsForDropdown, getSectionUrl } from "@/data/catalog";
import { getRankForXp } from "@/lib/gamification";

const PALETTES: { id: PaletteId; name: string; subtitle: string; swatch: [string, string, string] }[] = [
  { id: "soga", name: "Soga & Nila", subtitle: "Kertas Daluang · Vermilion · Nila", swatch: ["#F6F0E4", "#B83B2A", "#1F5C6E"] },
  { id: "candi", name: "Batu Candi & Tembaga", subtitle: "Kapur · Tembaga Tua · Verdigris", swatch: ["#F2EFEA", "#9E4F26", "#2C6B5B"] },
  { id: "tinta", name: "Pualam & Lazuardi", subtitle: "Pualam · Ultramarine · Telang", swatch: ["#F4F3F8", "#2D3FA8", "#7A3568"] },
  { id: "rempah", name: "Cengkih & Pandan", subtitle: "Linen · Crimson · Pandan Tua", swatch: ["#F7F1E8", "#8F2D3A", "#2B6244"] },
];

const FONTS: { id: FontPresetId; name: string; sample: string }[] = [
  { id: "editorial", name: "Klasik Hangat", sample: "Fraunces + Jakarta" },
  { id: "sastra", name: "Buku Sastra", sample: "Newsreader Serif" },
  { id: "geometris", name: "Modern Tegas", sample: "Syne + Bricolage" },
  { id: "naskah", name: "Naskah Puitis", sample: "Cormorant + Jakarta" },
];

export function SiteHeader({ currentSectionId }: { currentSectionId?: string }) {
  const router = useRouter();
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const [gamification] = useAtom(gamificationAtom);
  const [drawerOpen, setDrawerOpen] = useAtom(settingsDrawerOpenAtom);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dropdownItems = getAllSectionsForDropdown();
  const rank = getRankForXp(gamification.totalXp);

  useEffect(() => {
    if (!drawerOpen && !dropdownOpen && !mobileMenuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, dropdownOpen, mobileMenuOpen, setDrawerOpen]);

  const activeTopicLabel =
    dropdownItems.find((i) => i.section.id === currentSectionId)?.section.shortTitle ||
    "Pilih Topik";

  return (
    <>
      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-canvas) 88%, transparent)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          {/* Left: Mobile/Mid-width Menu + Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-full border cursor-pointer"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
              aria-label="Buka menu navigasi"
            >
              <PiListBold className="h-4 w-4" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
                  color: "#fff",
                }}
              >
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
                  <circle cx="12.5" cy="16" r="7.5" stroke="currentColor" strokeWidth="2.2" />
                  <circle cx="19.5" cy="16" r="7.5" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2" />
                </svg>
              </span>
              <div className="leading-tight whitespace-nowrap">
                <span className="font-display text-lg font-bold tracking-tight block">Logika</span>
                <span className="text-[10px] tracking-[0.14em] hidden xl:block" style={{ color: "var(--ink-muted)" }}>
                  Ruang Belajar Nalar
                </span>
              </div>
            </Link>
          </div>

          {/* Center nav + Topic Jump Dropdown (lg+ only so mid-width NEVER wraps or clips!) */}
          <nav className="hidden lg:flex items-center gap-1.5 shrink-0">
            <Link
              href="/peta"
              className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              <GiTreasureMap className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
              Peta Petualangan
            </Link>
            <Link
              href="/jelajah"
              className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              <GiCompass className="h-4 w-4 shrink-0" style={{ color: "var(--accent-secondary)" }} />
              Daftar Bab
            </Link>
            <Link
              href="/tentang"
              className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              Tentang
            </Link>

            <div className="relative ml-1 shrink-0">
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                <span className="max-w-[230px] truncate">{activeTopicLabel}</span>
                <PiCaretDownBold className="h-3.5 w-3.5 shrink-0 opacity-70" />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl p-2 paper-card z-50"
                  >
                    <p
                      className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      Lompat ke Topik
                    </p>
                    <div className="max-h-72 overflow-y-auto space-y-1">
                      {dropdownItems.map(({ partTitle, chapterTitle, section }) => {
                        const isLive = section.status === "live";
                        const isCurrent = section.id === currentSectionId;
                        return (
                          <button
                            key={section.id}
                            type="button"
                            disabled={!isLive}
                            onClick={() => {
                              setDropdownOpen(false);
                              if (isLive) router.push(getSectionUrl(section));
                            }}
                            className={`w-full text-left rounded-xl px-3 py-2 text-sm transition-colors flex items-center justify-between gap-2 ${
                              isLive
                                ? "hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                                : "opacity-45 cursor-not-allowed"
                            }`}
                            style={
                              isCurrent
                                ? {
                                    backgroundColor:
                                      "color-mix(in srgb, var(--accent-primary) 12%, transparent)",
                                  }
                                : undefined
                            }
                          >
                            <div>
                              <div className="font-medium leading-snug">{section.title}</div>
                              <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                                {partTitle} · {chapterTitle}
                              </div>
                            </div>
                            {isLive ? (
                              <span
                                className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                style={{
                                  backgroundColor:
                                    "color-mix(in srgb, var(--accent-secondary) 16%, transparent)",
                                  color: "var(--accent-secondary)",
                                }}
                              >
                                Terbuka
                              </span>
                            ) : (
                              <span className="shrink-0 text-[10px]" style={{ color: "var(--ink-muted)" }}>
                                Segera
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right: Poin HUD + Settings */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/profil"
              className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-transform hover:scale-[1.03] active:scale-[0.98]"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: "var(--bg-surface)",
              }}
              title={`Gelar saat ini: ${rank.current.title}`}
            >
              <span className="flex items-center gap-1 whitespace-nowrap" style={{ color: "var(--accent-gold)" }}>
                <GiSparkles className="h-3.5 w-3.5 shrink-0" />
                {gamification.totalXp} Poin
              </span>
              <span className="opacity-30 hidden sm:inline">|</span>
              <span className="hidden sm:flex items-center gap-1 whitespace-nowrap" style={{ color: "var(--accent-primary)" }}>
                <GiCampfire className="h-3.5 w-3.5 shrink-0" />
                {gamification.streakDays} hr
              </span>
              <GiTrophyCup className="h-3.5 w-3.5 shrink-0 hidden sm:inline" style={{ color: "var(--accent-secondary)" }} />
            </Link>

            <button
              type="button"
              onClick={() =>
                setTheme((t) => ({ ...t, mode: t.mode === "light" ? "dark" : "light" }))
              }
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
              aria-label="Ganti pencahayaan terang atau gelap"
            >
              {theme.mode === "light" ? (
                <PiMoonStarsDuotone className="h-4 w-4" />
              ) : (
                <PiSunDuotone className="h-4 w-4" style={{ color: "var(--accent-gold)" }} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}
              aria-label="Pengaturan tampilan dan huruf"
            >
              <PiSlidersHorizontalDuotone className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Tampilan</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-72 overflow-y-auto p-6 shadow-2xl lg:hidden"
              style={{ backgroundColor: "var(--bg-surface)", borderRight: "1px solid var(--border-hairline)" }}
            >
              <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: "var(--border-hairline)" }}>
                <span className="font-display text-xl font-bold">Navigasi Logika</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <PiXBold className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-5 space-y-2">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold paper-inset">
                  Beranda
                </Link>
                <Link href="/peta" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold paper-inset">
                  Peta Petualangan
                </Link>
                <Link href="/jelajah" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold paper-inset">
                  Daftar Bab
                </Link>
                <Link href="/profil" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold paper-inset">
                  Pohon Kemahiran & Lencana
                </Link>
                <Link href="/tentang" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold paper-inset">
                  Tentang & Dukungan (@raitucarp)
                </Link>
              </div>
              <div className="mt-6 pt-5 border-t space-y-2" style={{ borderColor: "var(--border-hairline)" }}>
                <div className="text-[11px] font-semibold uppercase tracking-wider px-1" style={{ color: "var(--ink-muted)" }}>
                  Topik Terbuka
                </div>
                {dropdownItems
                  .filter((i) => i.section.status === "live")
                  .map(({ section }) => (
                    <Link
                      key={section.id}
                      href={getSectionUrl(section)}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      {section.title}
                    </Link>
                  ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Appearance & Typography Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm overflow-y-auto p-6 shadow-2xl"
              style={{ backgroundColor: "var(--bg-surface)", borderLeft: "1px solid var(--border-hairline)" }}
            >
              <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: "var(--border-hairline)" }}>
                <div>
                  <h2 className="font-display text-xl font-bold">Suasana Bacaan</h2>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                    Sesuaikan warna, pencahayaan, dan jenis huruf
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <PiXBold className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                    Pencahayaan
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(["light", "dark"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTheme((t) => ({ ...t, mode: m }))}
                        className="flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition-all cursor-pointer"
                        style={{
                          borderColor: theme.mode === m ? "var(--accent-primary)" : "var(--border-hairline)",
                          backgroundColor:
                            theme.mode === m
                              ? "color-mix(in srgb, var(--accent-primary) 12%, transparent)"
                              : "var(--bg-canvas)",
                        }}
                      >
                        {m === "light" ? <PiSunDuotone className="h-4 w-4" /> : <PiMoonStarsDuotone className="h-4 w-4" />}
                        {m === "light" ? "Terang" : "Gelap"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                    Palet Warna Kurasi
                  </label>
                  <div className="mt-2 grid grid-cols-1 gap-2">
                    {PALETTES.map((p) => {
                      const active = theme.palette === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setTheme((t) => ({ ...t, palette: p.id }))}
                          className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer"
                          style={{
                            borderColor: active ? "var(--accent-primary)" : "var(--border-hairline)",
                            backgroundColor: active
                              ? "color-mix(in srgb, var(--accent-primary) 10%, transparent)"
                              : "var(--bg-canvas)",
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex -space-x-1">
                              {p.swatch.map((c) => (
                                <span
                                  key={c}
                                  className="h-4 w-4 rounded-full border border-black/20"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                            <div>
                              <div className="font-medium leading-tight">{p.name}</div>
                              <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>{p.subtitle}</div>
                            </div>
                          </div>
                          {active && <PiCheckBold className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                    Jenis Huruf
                  </label>
                  <div className="mt-2 grid grid-cols-1 gap-2">
                    {FONTS.map((f) => {
                      const active = theme.font === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setTheme((t) => ({ ...t, font: f.id }))}
                          className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer"
                          style={{
                            borderColor: active ? "var(--accent-primary)" : "var(--border-hairline)",
                            backgroundColor: active
                              ? "color-mix(in srgb, var(--accent-primary) 10%, transparent)"
                              : "var(--bg-canvas)",
                          }}
                        >
                          <div>
                            <div className="text-sm font-medium">{f.name}</div>
                            <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                              {f.sample}
                            </div>
                          </div>
                          {active && <PiCheckBold className="h-4 w-4" style={{ color: "var(--accent-primary)" }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                    Ukuran Huruf
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "normal", label: "Standar" },
                        { id: "nyaman", label: "Nyaman" },
                        { id: "besar", label: "Besar" },
                      ] as { id: TextScaleId; label: string }[]
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setTheme((t) => ({ ...t, textScale: s.id }))}
                        className="rounded-xl border py-2 text-xs font-medium cursor-pointer"
                        style={{
                          borderColor:
                            theme.textScale === s.id ? "var(--accent-primary)" : "var(--border-hairline)",
                          backgroundColor:
                            theme.textScale === s.id
                              ? "color-mix(in srgb, var(--accent-primary) 12%, transparent)"
                              : "var(--bg-canvas)",
                        }}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
