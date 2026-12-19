"use client";

import React, { useMemo, useState } from "react";
import { find, join, last, range } from "lodash-es";
import type { PairsLabCubeConfig } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { TupleCube3D } from "./TupleCube3D";
import { WordsLadder } from "./WordsLadder";
import { flatTupleTex, nestedTupleTex, setTex, wordsOfLength } from "./pairs-math";
import { lab } from "./lab.styles";
import { tupleCube as s } from "./TupleCubeCard.styles";

const POWERS = [1, 2, 3];

export function TupleCubeCard({ config }: { readonly config: PairsLabCubeConfig }) {
  const [size, setSize] = useState(Math.min(2, config.alphabet.length));
  const [power, setPower] = useState(3);
  const [activeKey, setActiveKey] = useState("");

  const alphabet = useMemo(() => config.alphabet.slice(0, size), [config.alphabet, size]);
  const words = useMemo(() => wordsOfLength(alphabet, power), [alphabet, power]);
  const active = find(words, (w) => join(w, "") === activeKey) ?? words[0];
  const activeWord = join(active, "");
  const powerTex = power === 1 ? "A" : `A^{${power}}`;
  const countTex = `|${powerTex}| = ${size}^{${power}} = ${words.length}`;

  const pickFromLadder = (length: number, key: string) => {
    setPower(length);
    setActiveKey(key);
  };

  const sizeButtons = range(1, config.alphabet.length + 1).map((n) => {
    const chooseSize = () => setSize(n);
    return (
      <button key={n} type="button" onClick={chooseSize} className={lab.toggle({ active: size === n, shape: "circle" })}>
        {n}
      </button>
    );
  });
  const powerButtons = POWERS.map((k) => {
    const choosePower = () => setPower(k);
    return (
      <button key={k} type="button" onClick={choosePower} className={lab.toggle({ active: power === k, shape: "circle" })}>
        {k}
      </button>
    );
  });
  const activeTupleTex = power < 3 ? flatTupleTex(active) : `${flatTupleTex(active)} = ${nestedTupleTex(active)}`;
  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}>
          <RichMathText text={config.title} />
        </h2>
        <p className={text({ leading: "none", className: "mt-1" })}>
          <RichMathText text={config.hint} />
        </p>
      </div>

      <div className={s.controls()}>
        <div className={s.controlGroup()}>
          <span className={lab.label()}>{config.sizeLabel}</span>
          {sizeButtons}
        </div>
        <div className={s.controlGroup()}>
          <span className={lab.label()}>{config.powerLabel}</span>
          {powerButtons}
        </div>
        <span className={lab.badge({ tone: "selection" })}>
          <MathTex tex={`A = ${setTex(alphabet)}`} />
        </span>
      </div>

      <TupleCube3D
        words={words}
        alphabet={alphabet}
        activeKey={activeWord}
        hint={config.stageHint}
        inspectPrefix={config.inspectPrefix}
        onSelect={setActiveKey}
      />

      <div className={s.inspect()}>
        <div className={surface({ variant: "canvas", radius: "2xl", padding: "sm" })}>
          <div className={lab.label({ size: "xs", caps: true })}>{config.wordLabel}</div>
          <div className={s.inspectValue({ word: true })}>{activeWord}</div>
        </div>
        <div className={surface({ variant: "canvas", radius: "2xl", padding: "sm" })}>
          <div className={lab.label({ size: "xs", caps: true })}>{config.nestedLabel}</div>
          <div className={s.inspectValue()}>
            <MathTex tex={activeTupleTex} />
          </div>
        </div>
        <div className={surface({ variant: "canvas", radius: "2xl", padding: "sm" })}>
          <div className={lab.label({ size: "xs", caps: true })}>{config.countLabel}</div>
          <div className={s.inspectValue()}><MathTex tex={countTex} /></div>
        </div>
      </div>

      <WordsLadder config={config} alphabet={alphabet} maxLength={last(POWERS) ?? power} activeKey={activeWord} onPick={pickFromLadder} />
    </section>
  );
}
