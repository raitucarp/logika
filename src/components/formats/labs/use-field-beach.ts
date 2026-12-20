"use client";

import { useMemo, useState } from "react";
import { constant, find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FieldSystemId, OrderedFieldsLabConfiguration, FieldLawId } from "@/data/schema/ordered-fields-lab";
import { fill } from "./inverse-math-text";
import { LAW_ORDER } from "./field-laws";
import { SYSTEMS } from "./field-systems";
import { conclusionOf, inspectAll } from "./field-verdict";
import { describeCheck, toneOf } from "./field-describe";
import { lawWords, systemWords } from "./field-words";
import type { FlagTone } from "./field-beach-flags";
import type { BeachSpecification } from "./field-beach-scene";

interface BeachState {
  readonly systemId: FieldSystemId;
  /** Each new inspection (a new system, or the button) counts up, so the flags run up again. */
  readonly run: number;
  readonly isProven: boolean;
  readonly picked: number | null;
}

const updateRunAndIsProven = (previous: BeachState) => ({ ...previous, run: previous.run + 1, isProven: false });
const updateIsProven = (previous: BeachState) => ({ ...previous, isProven: true });

/** The beach's state: which system is up for inspection, whether the proofs were read out, which flag is picked. */
export function useFieldBeach(configuration: OrderedFieldsLabConfiguration) {
  const [state, setState] = useState<BeachState>({
    systemId: configuration.systems[0]?.id ?? "int",
    run: 1,
    isProven: false,
    picked: null,
  });
  const system = systemWords(configuration, state.systemId);
  const structure = SYSTEMS[system.id];
  const checks = useMemo(() => inspectAll(structure), [structure]);
  const createTone = (law: FieldLawId) => toneOf(checks[law].status, state.isProven);
  const tones: FlagTone[] = map(LAW_ORDER, createTone);
  const marks = configuration.beach.flagMarks;

  const specification: BeachSpecification = useMemo(() => {
    const createCode = (law: FieldLawId) => lawWords(configuration, law).code;
    return {
      codes: map(LAW_ORDER, createCode),
      marks: { idle: "", ok: marks.pass, wait: marks.wait, bad: marks.fail },
    };
  }, [configuration, marks]);

  const conclusion = conclusionOf(checks, state.isProven);
  const createLaw = (law: FieldLawId) => lawWords(configuration, law).name;
  const conclusionLine = fill(configuration.beach.conclusions[conclusion.key], {
    sys: system.name,
    laws: join(map(conclusion.failing, createLaw), ", "),
    n: conclusion.waiting,
  });

  const pickedLaw = state.picked === null ? null : LAW_ORDER[state.picked];
  const picked = pickedLaw
    ? {
        law: lawWords(configuration, pickedLaw),
        ...describeCheck(configuration, lawWords(configuration, pickedLaw), system, structure, checks[pickedLaw]),
      }
    : null;
  const pickedTone = picked ? toneOf(checks[picked.law.id].status, state.isProven) : null;
  const verdicts = configuration.beach.stageVerdicts;
  const verdictWord = match(pickedTone)
    .with("ok", constant(verdicts.pass))
    .with("wait", constant(verdicts.wait))
    .otherwise(constant(verdicts.fail));
  const tag = picked ? fill(configuration.beach.stageTag, { code: picked.law.code, verdict: verdictWord }) : null;
  const isWait = (tone: FlagTone) => tone === "wait";
  const isWaiting = find(tones, isWait) !== undefined;

  const choose = (systemId: FieldSystemId) => {
    const updateState = ({ run, picked }: BeachState) => ({ systemId, run: run + 1, isProven: false, picked });
    return setState(updateState);
  };
  const reinspect = () => setState(updateRunAndIsProven);
  const prove = () => setState(updateIsProven);
  const pick = (index: number) => {
    const updatePicked = (previous: BeachState) => ({ ...previous, picked: previous.picked === index ? null : index });
    return setState(updatePicked);
  };

  return {
    systemId: state.systemId,
    run: state.run,
    isProven: state.isProven,
    pickedIndex: state.picked,
    detail: picked,
    system,
    tones,
    specification,
    conclusion,
    conclusionLine,
    pickedTone,
    tag,
    isWaiting,
    choose,
    reinspect,
    prove,
    pick,
  };
}
