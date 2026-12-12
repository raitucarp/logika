"use client";

import React from "react";
import { PiArrowsClockwiseBold, PiCrosshairBold, PiHandGrabbingDuotone, PiSparkleFill } from "react-icons/pi";
import formatsUi from "@/data/copy/formats-ui.json";
import { STAGE_TITLES, type AssemblyVariant } from "./types";

interface StageChromeProps {
  variant: AssemblyVariant;
  stageTitle?: string;
  assembledSteps: number;
  totalSteps: number;
  autoSpin: boolean;
  onToggleSpin: () => void;
  onResetCamera: () => void;
  snapBanner: string | null;
  holdingLabel: string | null;
  hudText: string;
  mountRef: React.RefObject<HTMLDivElement | null>;
}

export function StageChrome({
  variant,
  stageTitle,
  assembledSteps,
  totalSteps,
  autoSpin,
  onToggleSpin,
  onResetCamera,
  snapBanner,
  holdingLabel,
  hudText,
  mountRef,
}: StageChromeProps) {
  const ui = formatsUi.assembly;
  return (
    <div
      className="relative w-full overflow-hidden rounded-3xl border"
      style={{
        background:
          "radial-gradient(ellipse 76% 68% at 50% 45%, color-mix(in srgb, var(--accent-gold) 16%, var(--bg-surface)) 0%, var(--bg-canvas) 78%)",
        borderColor: "var(--border-strong)",
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-surface) 84%, transparent)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="flex items-center gap-2 text-xs font-bold tracking-wide" style={{ color: "var(--accent-primary)" }}>
          <PiHandGrabbingDuotone className="h-4 w-4" />
          <span>{stageTitle ?? STAGE_TITLES[variant]}</span>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px]"
            style={{ backgroundColor: "var(--bg-canvas)", color: "var(--accent-secondary)", border: "1px solid var(--border-hairline)" }}
          >
            {assembledSteps}/{totalSteps} {ui.stageAssembledSuffix}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onResetCamera}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer"
            style={{ backgroundColor: "var(--bg-canvas)", color: "var(--ink-secondary)", border: "1px solid var(--border-hairline)" }}
          >
            <PiCrosshairBold className="h-3.5 w-3.5" /> {ui.stageResetCamera}
          </button>
          <button
            type="button"
            onClick={onToggleSpin}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer"
            style={{
              backgroundColor: autoSpin ? "var(--accent-secondary)" : "var(--bg-canvas)",
              color: autoSpin ? "#fff" : "var(--ink-secondary)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            <PiArrowsClockwiseBold className="h-3.5 w-3.5" /> {autoSpin ? ui.stageSpinOn : ui.stageSpinOff}
          </button>
        </div>
      </div>

      <div className="relative">
        <div ref={mountRef} className="w-full" style={{ height: 420 }} />
        {snapBanner && (
          <div
            className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-white shadow-lg"
            style={{ backgroundColor: "var(--accent-secondary)" }}
          >
            <PiSparkleFill className="h-3.5 w-3.5 text-amber-300" />
            {snapBanner}
          </div>
        )}
        <div
          className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto rounded-2xl px-3.5 py-2 text-xs backdrop-blur-md flex items-center gap-2"
          style={{
            backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)",
            border: `1px solid ${holdingLabel ? "var(--accent-gold)" : "var(--border-hairline)"}`,
            color: "var(--ink-primary)",
          }}
        >
          <PiHandGrabbingDuotone className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
          <span>{hudText}</span>
        </div>
      </div>
    </div>
  );
}
