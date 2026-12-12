"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { GiChatBubble } from "react-icons/gi";
import { PiArrowsCounterClockwiseBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

export function SocraticFormat({ topic }: { topic: TopicContent }) {
  const { socratic } = topic;
  const turnMap = new Map(socratic.turns.map((t) => [t.id, t]));
  const [history, setHistory] = useState<
    { speaker: "Sokrates" | "Murid"; text: string; insight?: string }[]
  >([{ speaker: socratic.turns[0].speaker, text: socratic.turns[0].text }]);
  const [currentId, setCurrentId] = useState(socratic.turns[0].id);
  const currentTurn = turnMap.get(currentId);

  function chooseOption(label: string, nextId: string, insight: string) {
    const nextTurn = turnMap.get(nextId);
    const additions: { speaker: "Sokrates" | "Murid"; text: string; insight?: string }[] = [
      { speaker: "Murid", text: label, insight },
    ];
    if (nextTurn) additions.push({ speaker: nextTurn.speaker, text: nextTurn.text });
    setHistory((h) => [...h, ...additions]);
    setCurrentId(nextId);
  }

  function advanceLinear(nextId: string) {
    const nextTurn = turnMap.get(nextId);
    if (!nextTurn) return;
    setHistory((h) => [...h, { speaker: nextTurn.speaker, text: nextTurn.text }]);
    setCurrentId(nextId);
  }

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 pt-10">
      <header className="mb-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
              <GiChatBubble className="h-4 w-4" /> Bincang Sokrates · Giliran {history.length}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">{socratic.title}</h1>
            <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>{socratic.setting}</p>
          </div>
          {history.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setHistory([{ speaker: socratic.turns[0].speaker, text: socratic.turns[0].text }]);
                setCurrentId(socratic.turns[0].id);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <PiArrowsCounterClockwiseBold className="h-3.5 w-3.5" /> Ulangi Dialog
            </button>
          )}
        </div>
        <div className="paper-card rounded-3xl overflow-hidden p-1.5">
          <img src="/images/ornaments/sokrates-agora.webp" alt="Ilustrasi suasana dialog Sokrates" className="w-full h-44 sm:h-52 object-cover rounded-2xl art-adaptive" />
        </div>
      </header>

      <div className="space-y-4">
        {history.map((item, i) => {
          const isSokrates = item.speaker === "Sokrates";
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full">
              <div
                className="w-full rounded-3xl p-5 sm:p-6"
                style={{
                  backgroundColor: isSokrates ? "var(--bg-surface)" : "var(--bg-elevated)",
                  border: `1.5px solid ${isSokrates ? "var(--border-hairline)" : "var(--accent-primary)"}`,
                }}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: isSokrates ? "var(--accent-gold)" : "var(--accent-primary)" }}>
                    {isSokrates ? "S" : "K"}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: isSokrates ? "var(--accent-gold)" : "var(--accent-primary)" }}>
                    {isSokrates ? "Sokrates" : "Kamu"}
                  </span>
                </div>
                <p className="text-base leading-relaxed font-literary"><RichMathText text={item.text} /></p>
                {item.insight && (
                  <p className="text-xs mt-3 pt-2.5 border-t" style={{ borderColor: "var(--border-hairline)", color: "var(--accent-secondary)" }}>
                    <strong>Catatan Percakapan:</strong> <RichMathText text={item.insight} />
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {currentTurn && (
        <div className="mt-6 paper-inset rounded-3xl p-5 sm:p-6">
          {currentTurn.choices && currentTurn.choices.length > 0 ? (
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>Pilih tanggapanmu:</div>
              {currentTurn.choices.map((c, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={() => chooseOption(c.label, c.nextId, c.insight)}
                  className="w-full text-left rounded-2xl p-4 text-sm font-medium transition-all hover:-translate-y-0.5 cursor-pointer"
                  style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-strong)" }}
                >
                  <RichMathText text={c.label} />
                </motion.button>
              ))}
            </div>
          ) : currentTurn.nextId ? (
            <button type="button" onClick={() => advanceLinear(currentTurn.nextId!)} className="rounded-full px-6 py-2.5 text-sm font-semibold text-white cursor-pointer" style={{ backgroundColor: "var(--accent-primary)" }}>
              Lanjutkan Percakapan →
            </button>
          ) : (
            <div className="text-center space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent-secondary)" }}>Percakapan Selesai</div>
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                Kamu telah menyusuri argumen hingga ke akarnya. Tandai selesai di bawah atau ulangi untuk mencoba tanggapan lain.
              </p>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
