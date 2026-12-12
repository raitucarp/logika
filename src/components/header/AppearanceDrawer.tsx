"use client";

import React from "react";
import { useAtom } from "jotai";
import { PiSunDuotone, PiMoonStarsDuotone, PiCheckBold } from "react-icons/pi";
import { settingsDrawerOpenAtom, themeSettingsAtom } from "@/store/atoms";
import { AlmanacSheet, AlmanacSheetContent } from "@/components/ui/primitives";
import { APPEARANCE_DRAWER_COPY, FONTS, PALETTES, SCALES } from "./presets";

export function AppearanceDrawer() {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const [drawerOpen, setDrawerOpen] = useAtom(settingsDrawerOpenAtom);
  const optStyle = (active: boolean) => ({
    borderColor: active ? "var(--accent-primary)" : "var(--border-hairline)",
    backgroundColor: active ? "color-mix(in srgb, var(--accent-primary) 12%, transparent)" : "var(--bg-canvas)",
  });

  return (
    <AlmanacSheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <AlmanacSheetContent
        title={APPEARANCE_DRAWER_COPY.title}
        description={APPEARANCE_DRAWER_COPY.subtitle}
        closeAriaLabel={APPEARANCE_DRAWER_COPY.closeAria}
      >
        <div className="space-y-6">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              {APPEARANCE_DRAWER_COPY.modeLabel}
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {APPEARANCE_DRAWER_COPY.modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setTheme((t) => ({ ...t, mode: m.id as "light" | "dark" }))}
                  className="flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition-all cursor-pointer"
                  style={optStyle(theme.mode === m.id)}
                >
                  {m.id === "light" ? <PiSunDuotone className="h-4 w-4" /> : <PiMoonStarsDuotone className="h-4 w-4" />}
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              {APPEARANCE_DRAWER_COPY.paletteLabel}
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
                    style={optStyle(active)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-1">
                        {p.swatch.map((c) => (
                          <span key={c} className="h-4 w-4 rounded-full border border-black/20" style={{ backgroundColor: c }} />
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
              {APPEARANCE_DRAWER_COPY.fontLabel}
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
                    style={optStyle(active)}
                  >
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
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              {APPEARANCE_DRAWER_COPY.scaleLabel}
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SCALES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setTheme((t) => ({ ...t, textScale: s.id }))}
                  className="rounded-xl border py-2 text-xs font-medium cursor-pointer"
                  style={optStyle(theme.textScale === s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </AlmanacSheetContent>
    </AlmanacSheet>
  );
}
