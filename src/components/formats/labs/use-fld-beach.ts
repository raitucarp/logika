"use client";

import { useMemo, useState } from "react";
import { find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FldSystemId, OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";
import { fill } from "./inv-math";
import { LAW_ORDER } from "./fld-laws";
import { SYSTEMS } from "./fld-systems";
import { conclusionOf, inspectAll } from "./fld-verdict";
import { describeCheck, toneOf } from "./fld-describe";
import { lawWords, systemWords } from "./fld-words";
import type { FlagTone } from "./fld-beach-flags";
import type { BeachSpec } from "./fld-beach-scene";

interface BeachState {
  readonly systemId: FldSystemId;
  /** Each new inspection (a new system, or the button) counts up, so the flags run up again. */
  readonly run: number;
  readonly isProven: boolean;
  readonly picked: number | null;
}

/** The beach's state: which system is up for inspection, whether the proofs were read out, which flag is picked. */
export function useFldBeach(config: OrderedFieldsLabConfig) {
  const [state, setState] = useState<BeachState>({ systemId: config.systems[0]?.id ?? "int", run: 1, isProven: false, picked: null });
  const sys = systemWords(config, state.systemId);
  const structure = SYSTEMS[sys.id];
  const checks = useMemo(() => inspectAll(structure), [structure]);
  const tones: FlagTone[] = map(LAW_ORDER, (law) => toneOf(checks[law].status, state.isProven));
  const marks = config.beach.flagMarks;

  const spec: BeachSpec = useMemo(
    () => ({
      codes: map(LAW_ORDER, (law) => lawWords(config, law).code),
      marks: { idle: "", ok: marks.pass, wait: marks.wait, bad: marks.fail },
    }),
    [config, marks]
  );

  const conclusion = conclusionOf(checks, state.isProven);
  const conclusionLine = fill(config.beach.conclusions[conclusion.key], {
    sys: sys.name,
    laws: join(map(conclusion.failing, (law) => lawWords(config, law).name), ", "),
    n: conclusion.waiting,
  });

  const pickedLaw = state.picked === null ? null : LAW_ORDER[state.picked];
  const picked = pickedLaw ? { law: lawWords(config, pickedLaw), ...describeCheck(config, lawWords(config, pickedLaw), sys, structure, checks[pickedLaw]) } : null;
  const pickedTone = picked ? toneOf(checks[picked.law.id].status, state.isProven) : null;
  const v = config.beach.stageVerdicts;
  const verdictWord = match(pickedTone).with("ok", () => v.pass).with("wait", () => v.wait).otherwise(() => v.fail);
  const tag = picked ? fill(config.beach.stageTag, { code: picked.law.code, verdict: verdictWord }) : null;
  const isWaiting = find(tones, (t) => t === "wait") !== undefined;

  const choose = (systemId: FldSystemId) => setState(({ run, picked }) => ({ systemId, run: run + 1, isProven: false, picked }));
  const reinspect = () => setState((s) => ({ ...s, run: s.run + 1, isProven: false }));
  const prove = () => setState((s) => ({ ...s, isProven: true }));
  const pick = (i: number) => setState((s) => ({ ...s, picked: s.picked === i ? null : i }));

  return {
    systemId: state.systemId,
    run: state.run,
    isProven: state.isProven,
    pickedIndex: state.picked,
    detail: picked,
    sys, tones, spec, conclusion, conclusionLine, pickedTone, tag, isWaiting, choose, reinspect, prove, pick,
  };
}
