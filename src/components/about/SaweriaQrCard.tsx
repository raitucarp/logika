"use client";

import React, { useState } from "react";
import {
  PiCoffeeDuotone,
  PiArrowSquareOutBold,
  PiHeartDuotone,
  PiQrCodeDuotone,
} from "react-icons/pi";
import aboutCopy from "@/data/copy/about.json";

export function SaweriaQrCard() {
  const { support } = aboutCopy;
  const [showLiveQr, setShowLiveQr] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  return (
    <div className="lg:col-span-5 paper-card rounded-3xl p-6 sm:p-7 flex flex-col items-center text-center justify-between gap-4">
      <div className="space-y-1.5">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
          style={{ backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)", color: "var(--accent-gold)" }}
        >
          <PiCoffeeDuotone className="h-3.5 w-3.5" /> {support.badge}
        </span>
        <h2 className="font-display text-xl font-bold">{support.heading}</h2>
        <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {support.description}
        </p>
      </div>

      {showLiveQr && !qrFailed ? (
        <div className="w-full max-w-[290px] space-y-2">
          <div className="rounded-2xl overflow-hidden shadow-inner bg-[#fdfaf3] p-2 border" style={{ borderColor: "var(--border-strong)" }}>
            <iframe
              src={support.saweriaQrUrl}
              title={support.iframeTitle}
              onError={() => setQrFailed(true)}
              className="w-full h-[300px] border-0 rounded-xl"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowLiveQr(false)}
            className="text-[11px] font-medium underline underline-offset-2 cursor-pointer"
            style={{ color: "var(--ink-muted)" }}
          >
            Sembunyikan Kode QR
          </button>
        </div>
      ) : (
        <div
          className="w-full max-w-[290px] min-h-[280px] rounded-2xl p-6 border flex flex-col items-center justify-center gap-3 text-center"
          style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-strong)" }}
        >
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)", color: "var(--accent-gold)" }}
          >
            <PiQrCodeDuotone className="h-8 w-8" />
          </div>
          <div className="font-display font-bold text-base">{support.fallbackTitle}</div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {support.fallbackMessage}
          </p>
          <div className="mt-1 flex flex-col items-center gap-2 w-full">
            <a
              href={support.saweriaQrUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition-transform hover:scale-[1.03]"
              style={{ backgroundColor: "var(--accent-primary)" }}
            >
              {support.fallbackButtonLabel} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
            {!qrFailed && (
              <button
                type="button"
                onClick={() => setShowLiveQr(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              >
                <PiQrCodeDuotone className="h-3.5 w-3.5" /> Tampilkan Kode QR Langsung
              </button>
            )}
          </div>
        </div>
      )}

      <a href={support.saweriaQrUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline" style={{ color: "var(--accent-primary)" }}>
        <PiHeartDuotone className="h-4 w-4" /> {support.directLinkLabel}
        <PiArrowSquareOutBold className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
