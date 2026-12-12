"use client";

import React from "react";
import Link from "next/link";
import { PiArrowLeftBold, PiArrowRightBold, PiSquaresFourDuotone } from "react-icons/pi";
import {
  getAdjacentFormats,
  getSectionUrl,
  type FormatSlug,
  type SectionNode,
} from "@/data/catalog";

export function FormatNavBar({
  section,
  formatSlug,
}: {
  section: SectionNode;
  formatSlug: FormatSlug;
}) {
  const { prev, next } = getAdjacentFormats(formatSlug);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
      {prev ? (
        <Link
          href={getSectionUrl(section, prev.slug)}
          className="paper-card paper-card-interactive rounded-2xl p-4 flex items-center gap-3"
        >
          <PiArrowLeftBold className="h-5 w-5 shrink-0" style={{ color: "var(--accent-primary)" }} />
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Sebelumnya
            </div>
            <div className="font-semibold text-sm truncate">{prev.title}</div>
          </div>
        </Link>
      ) : (
        <Link
          href={getSectionUrl(section)}
          className="paper-card paper-card-interactive rounded-2xl p-4 flex items-center gap-3"
        >
          <PiSquaresFourDuotone className="h-5 w-5 shrink-0" style={{ color: "var(--accent-secondary)" }} />
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Halaman Topik
            </div>
            <div className="font-semibold text-sm truncate">{section.shortTitle}</div>
          </div>
        </Link>
      )}

      <Link
        href={getSectionUrl(section)}
        className="paper-inset rounded-2xl p-4 flex flex-col items-center justify-center text-center transition-opacity hover:opacity-85"
      >
        <PiSquaresFourDuotone className="h-4 w-4 mb-1" style={{ color: "var(--ink-muted)" }} />
        <span className="text-xs font-semibold">Daftar Isi Topik</span>
        <span className="text-[11px] truncate max-w-full" style={{ color: "var(--ink-muted)" }}>
          {section.shortTitle}
        </span>
      </Link>

      {next ? (
        <Link
          href={getSectionUrl(section, next.slug)}
          className="paper-card paper-card-interactive rounded-2xl p-4 flex items-center justify-end gap-3 text-right"
        >
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Berikutnya
            </div>
            <div className="font-semibold text-sm truncate">{next.title}</div>
          </div>
          <PiArrowRightBold className="h-5 w-5 shrink-0" style={{ color: "var(--accent-primary)" }} />
        </Link>
      ) : (
        <Link
          href="/peta"
          className="paper-card paper-card-interactive rounded-2xl p-4 flex items-center justify-end gap-3 text-right"
        >
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Topik Tuntas
            </div>
            <div className="font-semibold text-sm truncate">Kembali ke Peta Petualangan</div>
          </div>
          <PiArrowRightBold className="h-5 w-5 shrink-0" style={{ color: "var(--accent-secondary)" }} />
        </Link>
      )}
    </div>
  );
}
