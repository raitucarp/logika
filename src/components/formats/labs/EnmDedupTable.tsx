"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import type { DedupStep } from "./enm-dedup-math";
import { enm } from "./EnumerationLabs.styles";

interface EnmDedupTableProps {
  steps: DedupStep[];
  done: number;
  clean: number[];
  /** How many members g will have once every step is taken (cells reserved for them). */
  total: number;
  shift: boolean;
  heads: { position: string; shift: string; raw: string; cleanRow: string };
}

const rawTone = (s: DedupStep, done: number) =>
  match({ seen: s.i <= done, now: s.i === done, kind: s.kind })
    .with({ now: true }, () => "current" as const)
    .with({ seen: false }, () => "pending" as const)
    .with({ kind: "new" }, () => "fresh" as const)
    .otherwise(() => "struck" as const);

function Head({ tex }: { tex: string }) {
  return <span className={enm.rowHead()}><MathTex tex={tex} /></span>;
}

/** Tambi Ruhui's two rolls: the redundant list f with repeats struck out, and the clean list g growing under it. */
export function EnmDedupTable({ steps, done, clean, total, shift, heads }: EnmDedupTableProps) {
  const from = shift ? 0 : 1;
  return (
    <div className={`${enm.table()} space-y-3`}>
      <div className="space-y-1">
        <div className={enm.tableRow()}>
          <Head tex={heads.position} />
          {map(steps, (s) => <span key={s.i} className={enm.cell({ tone: "index" })}>{s.i}</span>)}
        </div>
        <div className={enm.tableRow()}>
          <Head tex={heads.raw} />
          {map(steps, (s) => <span key={s.i} className={enm.cell({ tone: rawTone(s, done) })}>{s.x}</span>)}
        </div>
      </div>
      <div className="space-y-1">
        <div className={enm.tableRow()}>
          <Head tex={shift ? heads.shift : heads.position} />
          {map(range(total), (j) => <span key={j} className={enm.cell({ tone: "index" })}>{j + from}</span>)}
        </div>
        <div className={enm.tableRow()}>
          <Head tex={heads.cleanRow} />
          {map(range(total), (j) => (
            <span key={j} className={enm.cell({ tone: j < clean.length ? "fresh" : "empty" })}>{j < clean.length ? clean[j] : "·"}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
