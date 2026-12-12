"use client";

import React from "react";
import { motion } from "framer-motion";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold, PiCheckCircleFill } from "react-icons/pi";
import { OPENLOGIC_PARTS, getSectionUrl, type PartNode } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";

export function RealmDetailPanel({
  selectedPart,
  completedKeys,
  onSelectPart,
}: {
  selectedPart: PartNode;
  completedKeys: string[];
  onSelectPart: (part: PartNode) => void;
}) {
  const { panel } = pagesCopy.peta;

  return (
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
            backgroundColor: selectedPart.status === "live" ? "color-mix(in srgb, var(--accent-secondary) 16%, transparent)" : "var(--bg-elevated)",
            color: selectedPart.status === "live" ? "var(--accent-secondary)" : "var(--ink-muted)",
          }}
        >
          {selectedPart.status === "live" ? (
            <><GiSparkles className="h-3 w-3" /> {panel.liveStatusPrefix} {selectedPart.order}</>
          ) : (
            <><GiPadlock className="h-3 w-3" /> {panel.lockedStatusPrefix} {selectedPart.order}</>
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
          <div style={{ color: "var(--ink-muted)" }}>{panel.biomeLabel}</div>
          <div className="font-semibold mt-0.5">{selectedPart.biome}</div>
        </div>
        <div className="paper-inset rounded-2xl p-3">
          <div style={{ color: "var(--ink-muted)" }}>{panel.scopeLabel}</div>
          <div className="font-semibold mt-0.5">
            {selectedPart.chapterCount} {panel.chapterUnit} · {selectedPart.sectionCount} {panel.sectionUnit}
          </div>
        </div>
      </div>

      {selectedPart.status === "live" ? (
        <div className="space-y-3 pt-2 border-t" style={{ borderColor: "var(--border-hairline)" }}>
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            {panel.questsHeading}
          </div>
          {selectedPart.chapters
            .flatMap((c) => c.sections)
            .filter((s) => s.status === "live")
            .map((sec) => {
              const doneCount = completedKeys.filter((k) => k.startsWith(`${sec.id}:`)).length;
              return (
                <AppLink
                  key={sec.id}
                  href={getSectionUrl(sec)}
                  className="block rounded-2xl p-4 transition-all hover:-translate-y-0.5"
                  style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border-hairline)" }}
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
                      {doneCount}{panel.doneSuffix}
                    </span>
                    <span>{panel.pointsPrefix} {sec.estimatedTotalXp} {panel.pointsUnit}</span>
                  </div>
                </AppLink>
              );
            })}
          <AppLink
            href={`/${selectedPart.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            {panel.enterPartPrefix} {selectedPart.title} <PiArrowRightBold className="h-4 w-4" />
          </AppLink>
        </div>
      ) : (
        <div className="paper-inset rounded-2xl p-4 text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {panel.lockedNotePrefix}{" "}
          <button
            type="button"
            onClick={() => onSelectPart(OPENLOGIC_PARTS[0])}
            className="underline font-semibold cursor-pointer"
            style={{ color: "var(--accent-primary)" }}
          >
            {panel.lockedFallbackRealm}
          </button>
          .
        </div>
      )}
    </motion.div>
  );
}
