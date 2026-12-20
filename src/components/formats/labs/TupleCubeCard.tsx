"use client";

import { useMemo, useState } from "react";
import { find, join, last } from "lodash-es";
import type { PairsLabCubeConfiguration } from "@/data/schema/pairs-lab";
import { surface } from "@/components/ui/recipes";
import { FormulaBox } from "./FormulaBox";
import { TupleCube3D } from "./TupleCube3D";
import { WordsLadder } from "./WordsLadder";
import { flatTupleTex, nestedTupleTex, wordsOfLength } from "./pairs-math";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { tupleCube as tupleCubeStyles } from "./TupleCubeCard.styles";
import { CubeControls, POWERS } from "./tuple-cube-card-parts";

const TUPLE_CUBE_CARD = {
  inspector: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm" }) },
  wordValue: { className: tupleCubeStyles.inspectValue({ word: true }) },
} as const;

interface WordInspectorProps {
  readonly size: number;
  readonly power: number;
  readonly words: string[][];
  readonly active: string[];
  readonly configuration: PairsLabCubeConfiguration;
  readonly activeWord: string;
}

/** The word picked, its length and its place in the product. */
function WordInspector({ size, power, words, active, configuration, activeWord }: WordInspectorProps) {
  const powerTex = power === 1 ? "A" : `A^{${power}}`;
  const countTex = `|${powerTex}| = ${size}^{${power}} = ${words.length}`;
  const activeTupleTex = power < 3 ? flatTupleTex(active) : `${flatTupleTex(active)} = ${nestedTupleTex(active)}`;
  return (
    <div className={tupleCubeStyles.inspect()}>
      <div {...TUPLE_CUBE_CARD.inspector}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.wordLabel}</div>
        <div {...TUPLE_CUBE_CARD.wordValue}>{activeWord}</div>
      </div>
      <div {...TUPLE_CUBE_CARD.inspector}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.nestedLabel}</div>
        <FormulaBox className={tupleCubeStyles.inspectValue()} tex={activeTupleTex} />
      </div>
      <div {...TUPLE_CUBE_CARD.inspector}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.countLabel}</div>
        <FormulaBox className={tupleCubeStyles.inspectValue()} tex={countTex} />
      </div>
    </div>
  );
}

interface TupleCubeCardProps {
  readonly configuration: PairsLabCubeConfiguration;
}

export function TupleCubeCard({ configuration }: TupleCubeCardProps) {
  const [size, setSize] = useState(Math.min(2, configuration.alphabet.length));
  const [power, setPower] = useState(3);
  const [activeKey, setActiveKey] = useState("");

  const alphabet = useMemo(() => configuration.alphabet.slice(0, size), [configuration.alphabet, size]);
  const words = useMemo(() => wordsOfLength(alphabet, power), [alphabet, power]);
  const isJoinOfActiveKey = (word: string[]) => join(word, "") === activeKey;
  const active = find(words, isJoinOfActiveKey) ?? words[0];
  const activeWord = join(active, "");

  const pickFromLadder = (length: number, key: string) => {
    setPower(length);
    setActiveKey(key);
  };

  const maxWordLength = last(POWERS) ?? power;
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <LabHeading
        tone={LAB_TONES.gold}
        eyebrow={configuration.eyebrow}
        title={configuration.title}
        hint={configuration.hint}
      />

      <CubeControls
        configuration={configuration}
        setSize={setSize}
        size={size}
        setPower={setPower}
        power={power}
        alphabet={alphabet}
      />

      <TupleCube3D
        words={words}
        alphabet={alphabet}
        activeKey={activeWord}
        hint={configuration.stageHint}
        inspectPrefix={configuration.inspectPrefix}
        onSelect={setActiveKey}
      />

      <WordInspector
        size={size}
        power={power}
        words={words}
        active={active}
        configuration={configuration}
        activeWord={activeWord}
      />

      <WordsLadder
        configuration={configuration}
        alphabet={alphabet}
        maxLength={maxWordLength}
        activeKey={activeWord}
        onPick={pickFromLadder}
      />
    </section>
  );
}
