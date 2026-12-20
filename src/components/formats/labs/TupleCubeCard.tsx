"use client";

import React, { useMemo, useState } from "react";
import { find, join, last, range } from "lodash-es";
import type { PairsLabCubeConfig } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { TupleCube3D } from "./TupleCube3D";
import { WordsLadder } from "./WordsLadder";
import { flatTupleTex, nestedTupleTex, setTex, wordsOfLength } from "./pairs-math";
import { LAB_BADGES, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { tupleCube as s } from "./TupleCubeCard.styles";

const POWERS = [1, 2, 3];

const TUPLE_CUBE_CARD = {
  inspector: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm" }) },
  wordValue: { className: s.inspectValue({ word: true }) },
} as const;

interface WordInspectorProps {
  readonly size: number;
  readonly power: number;
  readonly words: string[][];
  readonly active: string[];
  readonly config: PairsLabCubeConfig;
  readonly activeWord: string;
}

/** The word picked, its length and its place in the product. */
function WordInspector({ size, power, words, active, config, activeWord }: WordInspectorProps) {
  const powerTex = power === 1 ? "A" : `A^{${power}}`;
  const countTex = `|${powerTex}| = ${size}^{${power}} = ${words.length}`;
  const activeTupleTex = power < 3 ? flatTupleTex(active) : `${flatTupleTex(active)} = ${nestedTupleTex(active)}`;
  return (
    <div className={s.inspect()}>
      <div {...TUPLE_CUBE_CARD.inspector}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.wordLabel}</div>
        <div {...TUPLE_CUBE_CARD.wordValue}>{activeWord}</div>
      </div>
      <div {...TUPLE_CUBE_CARD.inspector}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.nestedLabel}</div>
        <FormulaBox className={s.inspectValue()} tex={activeTupleTex} />
      </div>
      <div {...TUPLE_CUBE_CARD.inspector}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.countLabel}</div>
        <FormulaBox className={s.inspectValue()} tex={countTex} />
      </div>
    </div>
  );
}

interface CubeControlsProps {
  readonly config: PairsLabCubeConfig;
  readonly setSize: React.Dispatch<React.SetStateAction<number>>;
  readonly size: number;
  readonly setPower: React.Dispatch<React.SetStateAction<number>>;
  readonly power: number;
  readonly alphabet: string[];
}

/** The size of the alphabet and the length of the words. */
function CubeControls({ config, setSize, size, setPower, power, alphabet }: CubeControlsProps) {
  const sizeButtons = range(1, config.alphabet.length + 1).map((n) => {
    const chooseSize = () => setSize(n);
    const sizeButtonClassName = lab.toggle({ active: size === n, shape: "circle" });
    return (
      <button key={n} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {n}
      </button>
    );
  });
  const powerButtons = POWERS.map((k) => {
    const choosePower = () => setPower(k);
    const powerButtonClassName = lab.toggle({ active: power === k, shape: "circle" });
    return (
      <button key={k} type={BUTTON_TYPE} onClick={choosePower} className={powerButtonClassName}>
        {k}
      </button>
    );
  });
  const alphabetTex = `A = ${setTex(alphabet)}`;
  return (
    <div className={s.controls()}>
      <LabelledRow className={s.controlGroup()} label={config.sizeLabel}>
        {sizeButtons}
      </LabelledRow>
      <LabelledRow className={s.controlGroup()} label={config.powerLabel}>
        {powerButtons}
      </LabelledRow>
      <span className={LAB_BADGES.selection}>
        <MathTex tex={alphabetTex} />
      </span>
    </div>
  );
}

export function TupleCubeCard({ config }: { readonly config: PairsLabCubeConfig }) {
  const [size, setSize] = useState(Math.min(2, config.alphabet.length));
  const [power, setPower] = useState(3);
  const [activeKey, setActiveKey] = useState("");

  const alphabet = useMemo(() => config.alphabet.slice(0, size), [config.alphabet, size]);
  const words = useMemo(() => wordsOfLength(alphabet, power), [alphabet, power]);
  const active = find(words, (w) => join(w, "") === activeKey) ?? words[0];
  const activeWord = join(active, "");

  const pickFromLadder = (length: number, key: string) => {
    setPower(length);
    setActiveKey(key);
  };

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <LabHeading tone={LAB_TONES.gold} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />

      <CubeControls config={config} setSize={setSize} size={size} setPower={setPower} power={power} alphabet={alphabet} />

      <TupleCube3D
        words={words}
        alphabet={alphabet}
        activeKey={activeWord}
        hint={config.stageHint}
        inspectPrefix={config.inspectPrefix}
        onSelect={setActiveKey}
      />

      <WordInspector size={size} power={power} words={words} active={active} config={config} activeWord={activeWord} />

      <WordsLadder config={config} alphabet={alphabet} maxLength={last(POWERS) ?? power} activeKey={activeWord} onPick={pickFromLadder} />
    </section>
  );
}
