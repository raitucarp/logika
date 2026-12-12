"use client";

import React from "react";
import { PiCodeBold, PiArrowSquareOutBold, PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import aboutCopy from "@/data/copy/about.json";
import { SaweriaQrCard } from "./SaweriaQrCard";

export function CreatorSupportGrid() {
  const { creator } = aboutCopy;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div
              className="h-14 w-14 rounded-2xl flex items-center justify-center font-display font-bold text-xl text-white shrink-0 shadow-sm"
              style={{ background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))" }}
            >
              {creator.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-bold">{creator.handle}</h2>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-bold"
                  style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 16%, transparent)", color: "var(--accent-secondary)" }}
                >
                  <PiCodeBold className="h-3.5 w-3.5" /> {creator.roleBadge}
                </span>
              </div>
              <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                {creator.subtitle}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {creator.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t" style={{ borderColor: "var(--border-hairline)" }}>
          {creator.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
                link.primary ? "text-white transition-transform hover:scale-[1.02]" : "border transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              style={
                link.primary
                  ? { backgroundColor: "var(--accent-primary)" }
                  : { borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }
              }
            >
              {link.label} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
          ))}
          <AppLink href={creator.exploreCta.href} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold" style={{ color: "var(--accent-secondary)" }}>
            {creator.exploreCta.label} <PiArrowRightBold className="h-3.5 w-3.5" />
          </AppLink>
        </div>
      </div>

      <SaweriaQrCard />
    </section>
  );
}
