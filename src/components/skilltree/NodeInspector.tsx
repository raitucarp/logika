"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { PiArrowRightBold, PiCheckCircleFill, PiLockSimpleBold } from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import type { TreeNode } from "./types";

const TIER_LABEL = {
  keystone: "Simpul Mahkota Topik",
  notable: "Simpul Jalur Utama",
  gateway: "Gerbang Awal",
  locked: "Wilayah Berkabut",
  small: "Simpul Kemahiran",
};

export function NodeInspector({ activeNode }: { activeNode: TreeNode | null }) {
  return (
    <AnimatePresence>
      {activeNode && (
        <motion.div
          key={activeNode.id}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.98 }}
          transition={{ duration: 0.18 }}
          className="paper-card absolute bottom-4 right-4 z-30 w-[290px] sm:w-[340px] rounded-2xl p-4 shadow-xl"
          style={{ borderColor: activeNode.completed ? activeNode.accentVar : "var(--border-strong)" }}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: "var(--border-hairline)" }}>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: activeNode.unlocked ? activeNode.accentVar : "var(--ink-muted)" }}>
              {TIER_LABEL[activeNode.tier]}
            </span>
            {activeNode.completed ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: "var(--accent-secondary)" }}>
                <PiCheckCircleFill className="h-3.5 w-3.5" /> Tuntas
              </span>
            ) : !activeNode.unlocked ? (
              <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: "var(--ink-muted)" }}>
                <PiLockSimpleBold className="h-3.5 w-3.5" /> Terkunci
              </span>
            ) : activeNode.xp ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: "var(--accent-gold)" }}>
                <GiSparkles className="h-3 w-3" /> +{activeNode.xp} Poin
              </span>
            ) : null}
          </div>

          <h3 className="font-display text-lg font-bold mt-2 leading-snug">{activeNode.title}</h3>
          <div className="text-[11px] font-medium mt-0.5" style={{ color: "var(--accent-secondary)" }}>
            {activeNode.subtitle}
          </div>
          <p className="text-xs mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {activeNode.description}
          </p>

          {activeNode.href && activeNode.unlocked && (
            <div className="mt-3.5 flex justify-end">
              <Link
                href={activeNode.href}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white transition-transform hover:scale-[1.03]"
                style={{ backgroundColor: "var(--accent-primary)" }}
              >
                Masuki Simpul <PiArrowRightBold className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
