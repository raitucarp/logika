"use client";

import React from "react";
import { useAtom } from "jotai";
import { PiSunDuotone, PiMoonStarsDuotone, PiCheckBold } from "react-icons/pi";
import { settingsDrawerOpenAtom, themeSettingsAtom } from "@/store/atoms";
import { AlmanacSheet, AlmanacSheetContent } from "@/components/ui/primitives";
import { APPEARANCE_DRAWER_COPY, FONTS, PALETTES, SCALES } from "./presets";
import { appearanceDrawer as s } from "./AppearanceDrawer.styles";

export function AppearanceDrawer() {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const [drawerOpen, setDrawerOpen] = useAtom(settingsDrawerOpenAtom);

  return (
    <AlmanacSheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <AlmanacSheetContent
        title={APPEARANCE_DRAWER_COPY.title}
        description={APPEARANCE_DRAWER_COPY.subtitle}
        closeAriaLabel={APPEARANCE_DRAWER_COPY.closeAria}
      >
        <div className="space-y-6">
          <div>
            <label className={s.label()}>
              {APPEARANCE_DRAWER_COPY.modeLabel}
            </label>
            <div className={s.options({ cols: 2 })}>
              {APPEARANCE_DRAWER_COPY.modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setTheme((t) => ({ ...t, mode: m.id as "light" | "dark" }))}
                  className={s.option({ layout: "mode", active: theme.mode === m.id })}
                >
                  {m.id === "light" ? <PiSunDuotone className="h-4 w-4" /> : <PiMoonStarsDuotone className="h-4 w-4" />}
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={s.label()}>
              {APPEARANCE_DRAWER_COPY.paletteLabel}
            </label>
            <div className={s.options()}>
              {PALETTES.map((p) => {
                const active = theme.palette === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setTheme((t) => ({ ...t, palette: p.id }))}
                    className={s.option({ layout: "palette", active })}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-1">
                        {p.swatch.map((c) => (
                          <span key={c} className={s.swatch()} style={{ backgroundColor: c }} />
                        ))}
                      </div>
                      <div>
                        <div className="font-medium leading-tight">{p.name}</div>
                        <div className={s.hint()}>{p.subtitle}</div>
                      </div>
                    </div>
                    {active && <PiCheckBold className="h-4 w-4 shrink-0 text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={s.label()}>
              {APPEARANCE_DRAWER_COPY.fontLabel}
            </label>
            <div className={s.options()}>
              {FONTS.map((f) => {
                const active = theme.font === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTheme((t) => ({ ...t, font: f.id }))}
                    className={s.option({ layout: "font", active })}
                  >
                    <div>
                      <div className="text-sm font-medium">{f.name}</div>
                      <div className={s.hint({ size: "sm" })}>{f.sample}</div>
                    </div>
                    {active && <PiCheckBold className="h-4 w-4 text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={s.label()}>
              {APPEARANCE_DRAWER_COPY.scaleLabel}
            </label>
            <div className={s.options({ cols: 3 })}>
              {SCALES.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setTheme((t) => ({ ...t, textScale: sc.id }))}
                  className={s.option({ layout: "scale", active: theme.textScale === sc.id })}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </AlmanacSheetContent>
    </AlmanacSheet>
  );
}
