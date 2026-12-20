"use client";

import { useState } from "react";
import { clamp } from "lodash-es";
import type { RealLineGapConfiguration } from "@/data/schema/real-line-lab";
import { fitLevel, fraction, improve, type Fraction } from "./real-line-gap-math";

const parse = (raw: string, digits: number, isSigned: boolean): bigint | null =>
  new RegExp(`^${isSigned ? "-?" : ""}\\d{1,${digits}}$`).test(raw.trim()) ? BigInt(raw.trim()) : null;

interface ChosenFraction {
  readonly numerator: number;
  readonly denominator: number;
}

/** State of Lab 2: the typed fraction, the chain of Ne' Lai's improvements from it, and the zoom of the ruler. */
export function useRealLineGap(configuration: RealLineGapConfiguration) {
  const first = configuration.presets[0] ?? { numerator: 3, denominator: 1 };
  const [numeratorText, setNumeratorText] = useState(String(first.numerator));
  const [denominatorText, setDenominatorText] = useState(String(first.denominator));
  const [chain, setChain] = useState<Fraction[]>([]);
  const start = fraction(BigInt(first.numerator), BigInt(first.denominator));
  const createInitialZoom = () => fitLevel(start, configuration.maxZoom);
  const [zoom, setZoomRaw] = useState(createInitialZoom);

  const numerator = parse(numeratorText, configuration.maxDigits, true);
  const denominator = parse(denominatorText, configuration.maxDigits, false);
  const typed =
    numerator !== null && denominator !== null && denominator > 0n ? fraction(numerator, denominator) : null;
  const candidate = chain.length > 0 ? chain[chain.length - 1] : typed;

  const setZoom = (zoomLevel: number) => setZoomRaw(clamp(Math.round(zoomLevel), 0, configuration.maxZoom));
  const typeNumerator = (text: string) => {
    setNumeratorText(text);
    setChain([]);
  };
  const typeDenominator = (text: string) => {
    setDenominatorText(text);
    setChain([]);
  };
  const choose = (chosenFraction: ChosenFraction) => {
    setNumeratorText(String(chosenFraction.numerator));
    setDenominatorText(String(chosenFraction.denominator));
    setChain([]);
    setZoom(
      fitLevel(fraction(BigInt(chosenFraction.numerator), BigInt(chosenFraction.denominator)), configuration.maxZoom)
    );
  };
  const step = () => {
    if (!candidate || chain.length >= configuration.maxSteps) return;
    const next = improve(candidate);
    const updateChain = (current: Fraction[]) => [...current, next];
    setChain(updateChain);
    setZoom(fitLevel(next, configuration.maxZoom));
  };

  return {
    numeratorText,
    denominatorText,
    typeNumerator,
    typeDenominator,
    candidate,
    next: candidate ? improve(candidate) : null,
    steps: chain.length,
    canStep: Boolean(candidate) && chain.length < configuration.maxSteps,
    zoom,
    setZoom,
    fit: () => candidate && setZoom(fitLevel(candidate, configuration.maxZoom)),
    choose,
    step,
    reset: () => setChain([]),
  };
}
