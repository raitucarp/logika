"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { createAvatar } from "@dicebear/core";
import { notionists } from "@dicebear/collection";
import { motion, AnimatePresence } from "framer-motion";
import {
  GiChatBubble,
  GiConversation,
  GiMusicalNotes,
  GiWrench,
  GiThirdEye,
  GiHelp,
  GiSpellBook,
} from "react-icons/gi";
import {
  PiArrowsCounterClockwiseBold,
  PiHeartFill,
  PiHeartDuotone,
  PiArrowsLeftRightBold,
  PiChatCircleDuotone,
  PiPlayFill,
  PiPauseFill,
  PiCheckSquareFill,
  PiSquareDuotone,
  PiArrowSquareOutBold,
  PiCodeBold,
  PiMagnifyingGlassDuotone,
  PiTimerDuotone,
} from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { Assembly3DStage } from "@/components/Assembly3DStage";
import {
  AlmanacAccordion,
  AlmanacAccordionContent,
  AlmanacAccordionItem,
  AlmanacAccordionTrigger,
  AlmanacProgress,
} from "@/components/ui/primitives";

/* =========================================================
   7. SOCRATIC DIALOGUE (EQUAL WIDTH, PROGRESS, WARM VOICE)
   ========================================================= */
export function SocraticFormat({ topic }: { topic: TopicContent }) {
  const { socratic } = topic;
  const turnMap = new Map(socratic.turns.map((t) => [t.id, t]));
  const [history, setHistory] = useState<
    { speaker: "Sokrates" | "Murid"; text: string; insight?: string }[]
  >([
    {
      speaker: socratic.turns[0].speaker,
      text: socratic.turns[0].text,
    },
  ]);
  const [currentId, setCurrentId] = useState<string>(socratic.turns[0].id);

  const currentTurn = turnMap.get(currentId);

  function chooseOption(label: string, nextId: string, insight: string) {
    const nextTurn = turnMap.get(nextId);
    const additions: { speaker: "Sokrates" | "Murid"; text: string; insight?: string }[] = [
      { speaker: "Murid", text: label, insight },
    ];
    if (nextTurn) {
      additions.push({ speaker: nextTurn.speaker, text: nextTurn.text });
    }
    setHistory((h) => [...h, ...additions]);
    setCurrentId(nextId);
  }

  function advanceLinear(nextId: string) {
    const nextTurn = turnMap.get(nextId);
    if (!nextTurn) return;
    setHistory((h) => [...h, { speaker: nextTurn.speaker, text: nextTurn.text }]);
    setCurrentId(nextId);
  }

  function resetDialogue() {
    setHistory([{ speaker: socratic.turns[0].speaker, text: socratic.turns[0].text }]);
    setCurrentId(socratic.turns[0].id);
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
            <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
              {socratic.setting}
            </p>
          </div>
          {history.length > 1 && (
            <button
              type="button"
              onClick={resetDialogue}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <PiArrowsCounterClockwiseBold className="h-3.5 w-3.5" /> Ulangi Dialog
            </button>
          )}
        </div>
        <div className="paper-card rounded-3xl overflow-hidden p-1.5">
          <img
            src="/images/ornaments/sokrates-agora.webp"
            alt="Ilustrasi suasana dialog Sokrates"
            className="w-full h-44 sm:h-52 object-cover rounded-2xl art-adaptive"
          />
        </div>
      </header>

      <div className="space-y-4">
        {history.map((item, i) => {
          const isSokrates = item.speaker === "Sokrates";
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full"
            >
              <div
                className="w-full rounded-3xl p-5 sm:p-6"
                style={{
                  backgroundColor: isSokrates ? "var(--bg-surface)" : "var(--bg-elevated)",
                  border: `1.5px solid ${
                    isSokrates ? "var(--border-hairline)" : "var(--accent-primary)"
                  }`,
                }}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{
                      backgroundColor: isSokrates ? "var(--accent-gold)" : "var(--accent-primary)",
                    }}
                  >
                    {isSokrates ? "S" : "K"}
                  </span>
                  <span
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: isSokrates ? "var(--accent-gold)" : "var(--accent-primary)" }}
                  >
                    {isSokrates ? "Sokrates" : "Kamu"}
                  </span>
                </div>
                <p className="text-base leading-relaxed font-literary">
                  <RichMathText text={item.text} />
                </p>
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
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                Pilih tanggapanmu:
              </div>
              {currentTurn.choices.map((c, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={() => chooseOption(c.label, c.nextId, c.insight)}
                  className="w-full text-left rounded-2xl p-4 text-sm font-medium transition-all hover:-translate-y-0.5 cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    border: "1px solid var(--border-strong)",
                  }}
                >
                  <RichMathText text={c.label} />
                </motion.button>
              ))}
            </div>
          ) : currentTurn.nextId ? (
            <button
              type="button"
              onClick={() => advanceLinear(currentTurn.nextId!)}
              className="rounded-full px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
              style={{ backgroundColor: "var(--accent-primary)" }}
            >
              Lanjutkan Percakapan →
            </button>
          ) : (
            <div className="text-center space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent-secondary)" }}>
                Percakapan Selesai
              </div>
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

function NotionistAvatar({
  seed,
  alt,
  sizeClass = "h-9 w-9",
}: {
  seed: string;
  alt: string;
  sizeClass?: string;
}) {
  const dataUri = useMemo(
    () =>
      createAvatar(notionists, {
        seed,
        size: 96,
        backgroundColor: ["f6efe2", "e8dfd1", "f3e5d0", "e2ece9", "f7e4d4"],
      }).toDataUri(),
    [seed]
  );

  return (
    <img
      src={dataUri}
      alt={alt}
      className={`${sizeClass} shrink-0 rounded-full object-cover`}
      style={{ border: "1.5px solid var(--border-strong)" }}
    />
  );
}

/* =========================================================
   8. THREAD (PROPER HEADER, NOTIONISTS AVATARS, FLAT RAIL)
   ========================================================= */
export function ThreadFormat({ topic }: { topic: TopicContent }) {
  const { thread } = topic;
  const [liked, setLiked] = useState<Record<number, boolean>>({});

  return (
    <article className="mx-auto max-w-2xl px-4 sm:px-6 pt-10">
      <header className="mb-6 space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-secondary)" }}>
            <GiConversation className="h-4 w-4" /> Utas Santai
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">{topic.title}</h1>
        </div>
        <div className="paper-card rounded-3xl overflow-hidden p-1.5">
          <img
            src="/images/ornaments/utas-sparks.webp"
            alt="Ilustrasi utas percakapan"
            className="w-full h-36 sm:h-44 object-cover rounded-2xl art-adaptive"
          />
        </div>
      </header>

      <div className="paper-card rounded-3xl p-5 sm:p-7">
        {/* Author Header */}
        <div className="pb-5 border-b flex items-center gap-3.5" style={{ borderColor: "var(--border-hairline)" }}>
          <NotionistAvatar
            seed={thread.authorHandle}
            alt={thread.authorName}
            sizeClass="h-12 w-12"
          />
          <div>
            <div className="font-bold text-base">{thread.authorName}</div>
            <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
              {thread.authorHandle} · {thread.timestamp}
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--ink-secondary)" }}>
              {thread.authorBio}
            </p>
          </div>
        </div>

        {/* 100% FLAT Twitter/X-style Thread Stream (NO Reddit indentation!) */}
        <div>
          {thread.posts.map((post, pIdx) => {
            const flatReplies: {
              displayName: string;
              handle: string;
              time: string;
              text: string;
              replyingTo: string;
            }[] = [];
            if (post.reply) {
              flatReplies.push({
                displayName: post.reply.displayName,
                handle: post.reply.handle,
                time: post.reply.time,
                text: post.reply.text,
                replyingTo: thread.authorHandle,
              });
              if (post.reply.nestedReply) {
                flatReplies.push({
                  displayName: post.reply.nestedReply.displayName,
                  handle: post.reply.nestedReply.handle,
                  time: post.reply.nestedReply.time,
                  text: post.reply.nestedReply.text,
                  replyingTo: post.reply.handle,
                });
              }
            }
            const hasMorePosts = pIdx < thread.posts.length - 1;

            return (
              <div key={post.index} className="border-b last:border-b-0 py-5" style={{ borderColor: "var(--border-hairline)" }}>
                {/* Main Post */}
                <div className="flex items-stretch gap-3.5">
                  <div className="flex flex-col items-center">
                    <NotionistAvatar
                      seed={thread.authorHandle}
                      alt={thread.authorName}
                      sizeClass="h-9 w-9"
                    />
                    {(flatReplies.length > 0 || hasMorePosts) && (
                      <span className="w-0.5 flex-1 min-h-[20px] mt-1.5" style={{ backgroundColor: "var(--border-strong)" }} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 pb-3">
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span className="font-bold">{thread.authorName}</span>
                      <span style={{ color: "var(--ink-muted)" }}>
                        {thread.authorHandle} · {post.index}/{thread.posts.length}
                      </span>
                    </div>

                    <p className="text-[15px] leading-relaxed whitespace-pre-line">
                      <RichMathText text={post.text} />
                    </p>

                    {post.formula && (
                      <div className="mt-2.5 rounded-xl px-4 py-1.5 text-sm" style={{ backgroundColor: "var(--bg-elevated)" }}>
                        <MathTex tex={post.formula} display />
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center gap-6 text-xs" style={{ color: "var(--ink-muted)" }}>
                      <button
                        type="button"
                        onClick={() => setLiked((l) => ({ ...l, [post.index]: !l[post.index] }))}
                        className="inline-flex items-center gap-1.5 cursor-pointer hover:opacity-80"
                        style={liked[post.index] ? { color: "var(--accent-primary)" } : undefined}
                      >
                        {liked[post.index] ? <PiHeartFill className="h-3.5 w-3.5" /> : <PiHeartDuotone className="h-3.5 w-3.5" />}
                        {post.likes}
                      </button>
                      <span className="inline-flex items-center gap-1.5">
                        <PiArrowsLeftRightBold className="h-3.5 w-3.5" /> {post.reposts}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <PiChatCircleDuotone className="h-3.5 w-3.5" /> {flatReplies.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Flat Twitter-style Replies (Same vertical rail, zero nested indentation!) */}
                {flatReplies.map((rep, rIdx) => {
                  const hasNextReply = rIdx < flatReplies.length - 1;
                  return (
                    <div key={rIdx} className="flex items-stretch gap-3.5 pt-2">
                      <div className="flex flex-col items-center">
                        <NotionistAvatar
                          seed={rep.handle}
                          alt={rep.displayName}
                          sizeClass="h-9 w-9"
                        />
                        {hasNextReply && (
                          <span className="w-0.5 flex-1 min-h-[16px] mt-1.5" style={{ backgroundColor: "var(--border-strong)" }} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pb-2">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs">
                          <span className="font-bold">{rep.displayName}</span>
                          <span style={{ color: "var(--ink-muted)" }}>{rep.handle} · {rep.time}</span>
                        </div>
                        <div className="text-[11px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                          Membalas <span style={{ color: "var(--accent-secondary)" }}>{rep.replyingTo}</span>
                        </div>
                        <p className="text-sm mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                          <RichMathText text={rep.text} />
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

/* =========================================================
   11. SONG LYRICS (WITH WEBAUDIO CHORDS)
   ========================================================= */
export function SongFormat({ topic }: { topic: TopicContent }) {
  const { song } = topic;
  const [activeSec, setActiveSec] = useState(0);
  const [simPlaying, setSimPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  function playGentleChord(chordIndex: number) {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const chords = [
        [293.66, 369.99, 440.0],
        [246.94, 293.66, 369.99],
        [196.0, 246.94, 293.66],
        [220.0, 277.18, 329.63],
      ];
      const notes = chords[chordIndex % chords.length];
      const now = ctx.currentTime;

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.0001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.055, now + i * 0.08 + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 2.5);
      });
    } catch {
      // ignore
    }
  }

  function togglePlay() {
    if (simPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      setSimPlaying(false);
    } else {
      setSimPlaying(true);
      let step = activeSec;
      playGentleChord(step);
      timerRef.current = setInterval(() => {
        step = (step + 1) % song.sections.length;
        setActiveSec(step);
        playGentleChord(step);
      }, 3600);
    }
  }

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-8">
      <div
        className="rounded-[2rem] overflow-hidden shadow-xl text-white"
        style={{
          background: `linear-gradient(145deg, ${song.gradientFrom} 0%, ${song.gradientTo} 65%, #11161f 100%)`,
        }}
      >
        <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
          <div className="md:col-span-4">
            <img
              src={song.coverImage}
              alt={song.title}
              className="w-full max-w-[250px] mx-auto aspect-square rounded-2xl object-cover shadow-2xl"
            />
          </div>
          <div className="md:col-span-8 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-white/80">
              <GiMusicalNotes className="h-4 w-4" /> Lirik & Nada · {song.album}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              {song.title}
            </h1>
            <p className="text-sm text-white/80">
              {song.artist} · {song.tempo} · Nada Dasar {song.keySignature}
            </p>

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-2 rounded-full bg-white text-slate-900 px-5 py-2.5 text-sm font-bold cursor-pointer hover:scale-105 transition-transform"
              >
                {simPlaying ? <PiPauseFill className="h-4 w-4" /> : <PiPlayFill className="h-4 w-4" />}
                {simPlaying ? "Hentikan Iringan Akor" : "Putar Iringan Akor"}
              </button>
              <span className="text-xs text-white/75">
                Klik bait mana saja untuk mendengar akor lembutnya
              </span>
            </div>
          </div>
        </div>

        <div className="bg-black/25 backdrop-blur-md px-6 sm:px-10 py-8 space-y-6">
          {song.sections.map((sec, idx) => {
            const focused = idx === activeSec;
            return (
              <div
                key={idx}
                onClick={() => {
                  setActiveSec(idx);
                  playGentleChord(idx);
                }}
                className={`rounded-2xl p-5 transition-all cursor-pointer ${
                  focused ? "bg-white/14 scale-[1.01]" : "opacity-65 hover:opacity-90"
                }`}
              >
                <div className="mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                    {sec.label}
                  </span>
                </div>
                <div className="space-y-1.5 font-display text-xl sm:text-2xl leading-relaxed">
                  {sec.lines.map((line, lIdx) => (
                    <p key={lIdx}>{line}</p>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

/* =========================================================
   12. PANDUAN RAKIT & BEDAH OBJEK (ORGANIC / CRAFT ANALOGY)
   ========================================================= */
function AssemblyDiagramSvg({ stepNumber }: { stepNumber: number }) {
  return (
    <div
      className="w-full sm:w-36 h-28 shrink-0 rounded-2xl flex items-center justify-center p-2.5"
      style={{
        backgroundColor: "var(--bg-canvas)",
        border: "1.5px solid var(--border-strong)",
      }}
    >
      <svg viewBox="0 0 120 84" className="w-full h-full" fill="none" stroke="var(--ink-primary)" strokeWidth="1.8">
        {stepNumber === 1 && (
          <>
            <ellipse cx="60" cy="48" rx="34" ry="18" stroke="var(--accent-gold)" strokeWidth="2.2" />
            <circle cx="48" cy="44" r="6" fill="var(--accent-primary)" stroke="none" />
            <circle cx="66" cy="50" r="6" fill="var(--accent-secondary)" stroke="none" />
            <circle cx="62" cy="34" r="5" fill="var(--accent-gold)" stroke="none" />
          </>
        )}
        {stepNumber === 2 && (
          <>
            <circle cx="44" cy="42" r="22" stroke="var(--accent-primary)" />
            <circle cx="76" cy="42" r="22" stroke="var(--accent-secondary)" strokeDasharray="4 3" />
            <circle cx="60" cy="42" r="7" fill="var(--accent-gold)" stroke="none" />
          </>
        )}
        {stepNumber === 3 && (
          <>
            <circle cx="60" cy="42" r="28" stroke="var(--accent-secondary)" />
            <circle cx="60" cy="42" r="18" stroke="var(--accent-gold)" />
            <circle cx="60" cy="42" r="8" fill="var(--accent-primary)" stroke="none" />
          </>
        )}
        {stepNumber >= 4 && (
          <>
            <path d="M 22 52 Q 42 20 60 42 T 98 34" stroke="var(--accent-primary)" strokeWidth="2.4" />
            <circle cx="34" cy="39" r="5.5" fill="var(--accent-gold)" stroke="none" />
            <circle cx="60" cy="42" r="5.5" fill="var(--accent-secondary)" stroke="none" />
            <circle cx="84" cy="39" r="5.5" fill="var(--accent-primary)" stroke="none" />
          </>
        )}
      </svg>
    </div>
  );
}

export function AssemblyFormat({ topic }: { topic: TopicContent }) {
  const { assembly } = topic;
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  function toggleStep(num: number) {
    setCheckedSteps((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]
    );
  }

  const allDone = checkedSteps.length === assembly.steps.length;
  const pct = Math.round((checkedSteps.length / assembly.steps.length) * 100);

  const stageVariant =
    topic.slug === "ekstensionalitas"
      ? "spice-tray"
      : topic.slug === "himpunan-bagian"
      ? "lotus-nest"
      : topic.slug === "himpunan-penting"
      ? "bamboo-beads"
      : "twin-ponds";

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-8">
      <header className="paper-card rounded-3xl p-6 sm:p-8 editorial-grid-bg space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono-code font-bold text-white"
              style={{ backgroundColor: "var(--accent-primary)" }}
            >
              <GiWrench className="h-3.5 w-3.5" /> PANDUAN RAKIT & BEDAH · {assembly.serialCode}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight mt-3">
              {assembly.productName}
            </h1>
            <p className="text-sm sm:text-base mt-1" style={{ color: "var(--ink-secondary)" }}>
              {assembly.productSubtitle}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="paper-inset rounded-xl px-3.5 py-2 text-right text-xs">
              <div>Tingkat: <strong>{assembly.difficulty}</strong> · <strong>{assembly.estimatedMinutes} mnt</strong></div>
            </div>
            <button
              type="button"
              onClick={() =>
                setCheckedSteps(allDone ? [] : assembly.steps.map((s) => s.stepNumber))
              }
              className="rounded-full px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
              style={{ backgroundColor: "var(--accent-secondary)" }}
            >
              {allDone ? "Bedah & Pisahkan Bagian" : "Rakit Semua Otomatis"}
            </button>
          </div>
        </div>

        {/* Live Interactive 3D Drag-to-Socket Assembly Stage */}
        <Assembly3DStage
          assembledSteps={checkedSteps.length}
          totalSteps={assembly.steps.length}
          variant={stageVariant}
          checkedSteps={checkedSteps}
          onToggleStep={toggleStep}
        />

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span>Progres Perakitan & Bedah Objek</span>
            <span>{checkedSteps.length}/{assembly.steps.length} Langkah ({pct}%)</span>
          </div>
          <AlmanacProgress value={pct} barColor="var(--accent-secondary)" />
        </div>
      </header>

      <section className="mt-8 paper-card rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold mb-4">
          Unsur-Unsur yang Dibedah & Dirakit
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {assembly.partsList.map((part) => (
            <div
              key={part.code}
              className="rounded-2xl p-4"
              style={{
                backgroundColor: "var(--bg-canvas)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              <span className="font-mono-code text-xs font-bold" style={{ color: "var(--accent-primary)" }}>
                [{part.code}] × {part.qty}
              </span>
              <div className="font-semibold text-sm mt-0.5"><RichMathText text={part.name} /></div>
              <div className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
                Jembatan makna: <RichMathText text={part.conceptMatch} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 space-y-4">
        {assembly.steps.map((step) => {
          const done = checkedSteps.includes(step.stepNumber);
          return (
            <div
              key={step.stepNumber}
              onClick={() => toggleStep(step.stepNumber)}
              className="paper-card rounded-3xl p-5 sm:p-6 cursor-pointer transition-all"
              style={{
                borderColor: done ? "var(--accent-secondary)" : "var(--border-hairline)",
                opacity: done ? 0.88 : 1,
              }}
            >
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <AssemblyDiagramSvg stepNumber={step.stepNumber} />

                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {done ? (
                        <PiCheckSquareFill className="h-5 w-5 shrink-0" style={{ color: "var(--accent-secondary)" }} />
                      ) : (
                        <PiSquareDuotone className="h-5 w-5 shrink-0" style={{ color: "var(--ink-muted)" }} />
                      )}
                      <h3 className={`font-display text-xl font-bold ${done ? "line-through" : ""}`}>
                        Langkah {step.stepNumber}: {step.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    <RichMathText text={step.instruction} />
                  </p>
                  {step.formula && (
                    <div className="rounded-xl px-4 py-1.5 inline-block" style={{ backgroundColor: "var(--bg-canvas)" }}>
                      <MathTex tex={step.formula} />
                    </div>
                  )}
                  <p className="text-xs font-medium" style={{ color: "var(--accent-gold)" }}>
                    Catatan pengamatan: <RichMathText text={step.tip} />
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </article>
  );
}

/* =========================================================
   13. GUIDED IMAGERY (WORKING COUNTDOWN TIMER + CONSISTENT ART)
   ========================================================= */
export function GuidedImageryFormat({ topic }: { topic: TopicContent }) {
  const { guidedImagery } = topic;
  const [stepIdx, setStepIdx] = useState(0);
  const step = guidedImagery.steps[stepIdx];
  const [secondsLeft, setSecondsLeft] = useState<number>(step.durationSec);
  const [running, setRunning] = useState(false);

  const fallbackImg =
    guidedImagery.steps.find((s) => s.image)?.image ||
    `/images/${topic.slug}/guided-1.webp`;

  useEffect(() => {
    setSecondsLeft(step.durationSec);
    setRunning(false);
  }, [stepIdx, step.durationSec]);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, secondsLeft]);

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
      <header className="text-center max-w-2xl mx-auto mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-secondary)" }}>
          <GiThirdEye className="h-4 w-4" /> Bayangan Terpandu
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">{guidedImagery.title}</h1>
        <p className="text-sm mt-2" style={{ color: "var(--ink-secondary)" }}>
          {guidedImagery.intro}
        </p>
      </header>

      <div className="paper-card rounded-[2rem] overflow-hidden">
        <div className="relative h-60 sm:h-72 w-full overflow-hidden">
          <img
            src={step.image || fallbackImg}
            alt={step.title}
            className="h-full w-full object-cover art-adaptive"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end justify-between gap-4 p-6">
            <div className="text-white">
              <span className="text-xs uppercase tracking-widest text-amber-300">
                Tahap {step.stepNumber} dari {guidedImagery.steps.length}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">{step.title}</h2>
            </div>

            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(step.durationSec);
                setRunning((r) => !r);
              }}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-white/25"
            >
              <PiTimerDuotone className="h-4 w-4 text-amber-300" />
              {running ? `Jeda (${secondsLeft}d)` : secondsLeft === 0 ? "Ulangi Timer" : `Mulai ${secondsLeft}d`}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.stepNumber}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="p-6 sm:p-10 space-y-6"
          >
            <p className="font-literary text-xl sm:text-2xl leading-[1.9]"><RichMathText text={step.prompt} /></p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="paper-inset rounded-2xl p-4 text-xs leading-relaxed">
                <strong className="block uppercase tracking-wider mb-1" style={{ color: "var(--accent-gold)" }}>
                  Isyarat Indrawi
                </strong>
                {step.sensoryCue}
              </div>
              <div className="paper-inset rounded-2xl p-4 text-xs leading-relaxed">
                <strong className="block uppercase tracking-wider mb-1" style={{ color: "var(--accent-primary)" }}>
                  Jangkar Gagasan
                </strong>
                <RichMathText text={step.conceptAnchor} />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: "var(--border-hairline)" }}>
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="rounded-full border px-5 py-2 text-sm font-semibold disabled:opacity-35 cursor-pointer"
                style={{ borderColor: "var(--border-strong)" }}
              >
                ← Sebelumnya
              </button>
              <span className="text-xs font-mono-code" style={{ color: "var(--ink-muted)" }}>
                {stepIdx + 1} / {guidedImagery.steps.length}
              </span>
              <button
                type="button"
                disabled={stepIdx === guidedImagery.steps.length - 1}
                onClick={() => setStepIdx((i) => Math.min(guidedImagery.steps.length - 1, i + 1))}
                className="rounded-full px-5 py-2 text-sm font-semibold text-white disabled:opacity-35 cursor-pointer"
                style={{ backgroundColor: "var(--accent-primary)" }}
              >
                Tahap Berikutnya →
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </article>
  );
}

/* =========================================================
   15. FAQ (STABLE Q01..Q16 NUMBERING + COLOR-CODED CATEGORIES)
   ========================================================= */
const FAQ_CAT_COLORS: Record<string, string> = {
  Dasar: "var(--accent-secondary)",
  Analogi: "var(--accent-gold)",
  "Notasi & Rumus": "#6366f1",
  "Jebakan Umum": "var(--accent-primary)",
  Lanjutan: "#a855f7",
};

export function FaqFormat({ topic }: { topic: TopicContent }) {
  const { faq } = topic;
  const categories = ["Semua", "Dasar", "Analogi", "Notasi & Rumus", "Jebakan Umum", "Lanjutan"] as const;
  const [selectedCat, setSelectedCat] = useState<string>("Semua");
  const [query, setQuery] = useState("");

  const indexed = faq.items.map((item, idx) => ({ ...item, stableNumber: idx + 1 }));
  const filtered = indexed.filter((item) => {
    const matchCat = selectedCat === "Semua" || item.category === selectedCat;
    const matchQ =
      !query.trim() ||
      item.question.toLowerCase().includes(query.toLowerCase()) ||
      item.answer.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <article className="mx-auto max-w-6xl px-4 sm:px-6 pt-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 lg:sticky lg:top-24 paper-card rounded-3xl p-6 space-y-5">
          <div className="rounded-2xl overflow-hidden">
            <img
              src="/images/ornaments/faq-compass.webp"
              alt="Ilustrasi kompas tanya jawab"
              className="w-full h-36 object-cover art-adaptive"
            />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-primary)" }}>
              <GiHelp className="h-4 w-4" /> {faq.items.length} Pertanyaan
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              Tanya Jawab: {topic.title}
            </h1>
            <p className="text-xs mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              <RichMathText text={faq.intro} />
            </p>
          </div>

          <div className="relative">
            <PiMagnifyingGlassDuotone className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari pertanyaan atau istilah..."
              className="w-full rounded-xl border pl-10 pr-4 py-2 text-sm focus:outline-none"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-canvas)",
              }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className="rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--accent-primary)" : "var(--bg-elevated)",
                    color: active ? "#fff" : "var(--ink-secondary)",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="text-xs pt-3 border-t" style={{ borderColor: "var(--border-hairline)", color: "var(--ink-muted)" }}>
            Menampilkan <strong>{filtered.length}</strong> dari {faq.items.length} pertanyaan.
          </div>
        </aside>

        <div className="lg:col-span-8">
          <AlmanacAccordion type="multiple" defaultValue={[filtered[0]?.id ?? ""]} className="space-y-3">
            {filtered.map((item) => (
              <AlmanacAccordionItem key={item.id} value={item.id}>
                <AlmanacAccordionTrigger>
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-mono-code font-bold shrink-0"
                      style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-primary)" }}
                    >
                      Q{String(item.stableNumber).padStart(2, "0")}
                    </span>
                    <div>
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider block mb-0.5"
                        style={{ color: FAQ_CAT_COLORS[item.category] ?? "var(--ink-muted)" }}
                      >
                        {item.category}
                      </span>
                      <span><RichMathText text={item.question} /></span>
                    </div>
                  </div>
                </AlmanacAccordionTrigger>
                <AlmanacAccordionContent>
                  <p className="whitespace-pre-line"><RichMathText text={item.answer} /></p>
                  {item.formula && (
                    <div className="mt-3 rounded-xl px-4 py-1.5" style={{ backgroundColor: "var(--bg-canvas)" }}>
                      <MathTex tex={item.formula} display />
                    </div>
                  )}
                </AlmanacAccordionContent>
              </AlmanacAccordionItem>
            ))}
          </AlmanacAccordion>
        </div>
      </div>
    </article>
  );
}

/* =========================================================
   16. LEARN MORE (FIXED CONTRAST, NO DOUBLE HEADERS, ALL FORMULAS!)
   ========================================================= */
export function LearnMoreFormat({ topic }: { topic: TopicContent }) {
  const { learnMore } = topic;
  const [showRawTex, setShowRawTex] = useState(false);

  const badgeLabel: Record<string, string> = {
    defn: "Definisi",
    prop: "Proposisi",
    ex: "Contoh",
    prob: "Latihan",
    explain: "Penjelasan",
  };

  const tagLabel: Record<string, string> = {
    novice: "Pengantar",
    math: "Matematika",
  };

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
      <header className="pb-8 border-b space-y-6" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
              <GiSpellBook className="h-4 w-4" /> Bacaan Lengkap & Pustaka Asli
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">
              {topic.title}
            </h1>
            <p className="text-sm mt-2" style={{ color: "var(--ink-secondary)" }}>
              {learnMore.introNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowRawTex((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--ink-primary)",
              }}
            >
              <PiCodeBold className="h-3.5 w-3.5" />
              {showRawTex ? "Sembunyikan Naskah LaTeX" : "Lihat Naskah LaTeX"}
            </button>
            <a
              href={topic.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              style={{ backgroundColor: "var(--accent-primary)" }}
            >
              Pustaka OpenLogic <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
        <div className="paper-card rounded-3xl overflow-hidden p-1.5">
          <img
            src="/images/ornaments/pelajari-codex.webp"
            alt="Ilustrasi naskah lengkap logika"
            className="w-full h-44 sm:h-52 object-cover rounded-2xl art-adaptive"
          />
        </div>
      </header>

      {showRawTex && (
        <pre
          className="mt-6 rounded-2xl p-5 overflow-x-auto text-xs font-mono-code leading-relaxed"
          style={{
            backgroundColor: "var(--bg-elevated)",
            border: "1px solid var(--border-strong)",
          }}
        >
          <code>{learnMore.rawLatexSnippet}</code>
        </pre>
      )}

      <div className="mt-8 space-y-5">
        {learnMore.blocks.map((block, idx) => {
          if (block.kind === "paragraph") {
            return (
              <div key={idx} className="space-y-2">
                <p className="text-base leading-[1.85]" style={{ color: "var(--ink-primary)" }}>
                  <RichMathText text={block.body} />
                </p>
                {block.formula && (
                  <div className="rounded-xl px-4 py-2" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-hairline)" }}>
                    <MathTex tex={block.formula} display />
                  </div>
                )}
              </div>
            );
          }

          const badge = badgeLabel[block.kind];
          const showTitle = block.title && block.title.toLowerCase() !== badge.toLowerCase();

          return (
            <div key={idx} className="paper-card rounded-2xl p-5 sm:p-6 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor:
                      block.kind === "defn" || block.kind === "prop"
                        ? "color-mix(in srgb, var(--accent-primary) 15%, transparent)"
                        : "var(--bg-elevated)",
                    color:
                      block.kind === "defn" || block.kind === "prop"
                        ? "var(--accent-primary)"
                        : "var(--ink-primary)",
                  }}
                >
                  {badge}
                </span>
                {showTitle && (
                  <span className="font-display font-bold text-lg">
                    <RichMathText text={block.title!} />
                  </span>
                )}
                {block.tag && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{ backgroundColor: "var(--bg-canvas)", color: "var(--ink-muted)" }}
                  >
                    {tagLabel[block.tag] ?? block.tag}
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                <RichMathText text={block.body} />
              </p>
              {block.formula && (
                <div className="rounded-xl px-4 py-1.5" style={{ backgroundColor: "var(--bg-canvas)" }}>
                  <MathTex tex={block.formula} display />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}
