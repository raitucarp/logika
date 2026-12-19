"use client";

import { useState } from "react";
import { clamp } from "lodash-es";
import type { RlnGapConfig } from "@/data/schema/real-line-lab";
import { fitLevel, frac, improve, type Frac } from "./rln-gap-math";

const parse = (raw: string, digits: number, isSigned: boolean): bigint | null =>
  new RegExp(`^${isSigned ? "-?" : ""}\\d{1,${digits}}$`).test(raw.trim()) ? BigInt(raw.trim()) : null;

/** State of Lab 2: the typed fraction, the chain of Ne' Lai's improvements from it, and the zoom of the ruler. */
export function useRlnGap(config: RlnGapConfig) {
  const first = config.presets[0] ?? { p: 3, q: 1 };
  const [pText, setPText] = useState(String(first.p));
  const [qText, setQText] = useState(String(first.q));
  const [chain, setChain] = useState<Frac[]>([]);
  const start = frac(BigInt(first.p), BigInt(first.q));
  const [zoom, setZoomRaw] = useState(() => fitLevel(start, config.maxZoom));

  const p = parse(pText, config.maxDigits, true);
  const q = parse(qText, config.maxDigits, false);
  const typed = p !== null && q !== null && q > 0n ? frac(p, q) : null;
  const cand = chain.length > 0 ? chain[chain.length - 1] : typed;

  const setZoom = (k: number) => setZoomRaw(clamp(Math.round(k), 0, config.maxZoom));
  const typeP = (v: string) => { setPText(v); setChain([]); };
  const typeQ = (v: string) => { setQText(v); setChain([]); };
  const choose = (f: { readonly p: number; readonly q: number }) => {
    setPText(String(f.p));
    setQText(String(f.q));
    setChain([]);
    setZoom(fitLevel(frac(BigInt(f.p), BigInt(f.q)), config.maxZoom));
  };
  const step = () => {
    if (!cand || chain.length >= config.maxSteps) return;
    const next = improve(cand);
    setChain((c) => [...c, next]);
    setZoom(fitLevel(next, config.maxZoom));
  };

  return {
    pText,
    qText,
    typeP,
    typeQ,
    cand,
    next: cand ? improve(cand) : null,
    steps: chain.length,
    canStep: Boolean(cand) && chain.length < config.maxSteps,
    zoom,
    setZoom,
    fit: () => cand && setZoom(fitLevel(cand, config.maxZoom)),
    choose,
    step,
    reset: () => setChain([]),
  };
}
