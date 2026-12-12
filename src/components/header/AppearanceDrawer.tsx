"use client";

import React from "react";
import { useAtom } from "jotai";
import { motion, AnimatePresence } from "framer-motion";
import { PiSunDuotone, PiMoonStarsDuotone, PiXBold, PiCheckBold } from "react-icons/pi";
import { settingsDrawerOpenAtom, themeSettingsAtom, type TextScaleId } from "@/store/atoms";
import { FONTS, PALETTES } from "./presets";

const SCALES: { id: TextScaleId; label: string }[] = [
  { id: "normal", label: "Standar" },
  { id: "nyaman", label: "Nyaman" },
  { id: "besar", label: "Besar" },
];

export function AppearanceDrawer() {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const [drawerOpen, setDrawerOpen] = useAtom(settingsDrawerOpenAtom);
  const optStyle = (active: boolean) => ({
    borderColor: active ? "var(--accent-primary)" : "var(--border-hairline)",
    backgroundColor: active ? "color-mix(in srgb, var(--accent-primary) 12%, transparent)" : "var(--bg-canvas)",
  });

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs" />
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
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>Sesuaikan warna, pencahayaan, dan jenis huruf</p>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer">
                <PiXBold className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>Pencahayaan</label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["light", "dark"] as const).map((m) => (
                    <button key={m} type="button" onClick={() => setTheme((t) => ({ ...t, mode: m }))} className="flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition-all cursor-pointer" style={optStyle(theme.mode === m)}>
                      {m === "light" ? <PiSunDuotone className="h-4 w-4" /> : <PiMoonStarsDuotone className="h-4 w-4" />}
                      {m === "light" ? "Terang" : "Gelap"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>Palet Warna Kurasi</label>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {PALETTES.map((p) => {
                    const active = theme.palette === p.id;
                    return (
                      <button key={p.id} type="button" onClick={() => setTheme((t) => ({ ...t, palette: p.id }))} className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer" style={optStyle(active)}>
                        <div className="flex items-center gap-3">
                          <div className="flex -space-x-1">
                            {p.swatch.map((c) => <span key={c} className="h-4 w-4 rounded-full border border-black/20" style={{ backgroundColor: c }} />)}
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
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>Jenis Huruf</label>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {FONTS.map((f) => {
                    const active = theme.font === f.id;
                    return (
                      <button key={f.id} type="button" onClick={() => setTheme((t) => ({ ...t, font: f.id }))} className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer" style={optStyle(active)}>
                        <div>
                          <div className="text-sm font-medium">{f.name}</div>
                          <div className="text-xs" style={{ color: "var(--ink-muted)" }}>{f.sample}</div>
                        </div>
                        {active && <PiCheckBold className="h-4 w-4" style={{ color: "var(--accent-primary)" }} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>Ukuran Huruf</label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {SCALES.map((s) => (
                    <button key={s.id} type="button" onClick={() => setTheme((t) => ({ ...t, textScale: s.id }))} className="rounded-xl border py-2 text-xs font-medium cursor-pointer" style={optStyle(theme.textScale === s.id)}>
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
  );
}
