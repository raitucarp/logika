"use client";

import React from "react";
import { filter, isEmpty, join, map, take } from "lodash-es";
import type { SbnChainsConfig, SbnNames } from "@/data/schema/schroder-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import type { SbnNode, SbnTrace } from "./sbn-chains";
import { nameOf, sameElem, texOf, type Elem } from "./sbn-math";
import { sbn } from "./SchroderLabs.styles";

interface SbnChainsReadoutProps {
  config: SbnChainsConfig;
  names: SbnNames;
  pickedNode: SbnNode | null;
  trace: SbnTrace | null;
  h: { a: Elem; b: Elem; viaG: boolean }[];
  back: { b: Elem; a: Elem; seen: boolean }[];
}

/** Boats shown along a chain line before the rest is cut short. */
const SHOWN_STEPS = 6;

const sideName = (names: SbnNames, node: SbnNode) => (node.side === "ternate" ? names.ternate : names.tidore);

/** The picked boat's chain (back to its start), the berthing h boat by boat, and the check that h fills each berth once. */
export function SbnChainsReadout({ config, names, pickedNode, trace, h, back }: SbnChainsReadoutProps) {
  const path = trace ? join(map(take(trace.path, SHOWN_STEPS), (n) => `${nameOf(n.e)} (${sideName(names, n)})`), " ← ") : "";
  const cut = trace !== null && trace.path.length > SHOWN_STEPS;
  const fromBeyond = filter(back, (x) => !x.seen);

  return (
    <div className={sbn.panel()}>
      {pickedNode && trace ? (
        <p className={sbn.step({ tone: "gold" })}>
          <RichMathText text={fill(config.chainLine, { boat: `${nameOf(pickedNode.e)} (${sideName(names, pickedNode)})`, kind: config.kinds[trace.kind] })} />
          <span className={sbn.why()}>{fill(config.pathLine, { path })}{cut ? ` ${config.pathMore}` : ""}</span>
        </p>
      ) : (
        <p className={sbn.step()}><RichMathText text={config.pickHint} /></p>
      )}

      <p className={sbn.note()}><RichMathText text={config.ruleLine} /></p>
      <div>
        <span className="text-xs font-bold text-ink-muted"><RichMathText text={config.hTitle} /></span>
        <div className={sbn.hList({ className: "mt-1.5" })}>
          {map(h, (x) => (
            <span key={nameOf(x.a)} className={sbn.hItem({ via: x.viaG ? "g" : "f", picked: pickedNode?.side === "ternate" && sameElem(pickedNode.e, x.a) })}>
              <RichMathText text={fill(x.viaG ? config.viaG : config.viaF, { a: texOf(x.a), b: texOf(x.b) })} />
            </span>
          ))}
        </div>
      </div>
      <p className={sbn.verdict({ ok: true })}>
        <RichMathText text={fill(config.checkLine, { count: back.length })} />
        {!isEmpty(fromBeyond) && (
          <span className={sbn.why()}>
            <RichMathText text={fill(config.checkBeyond, { list: join(map(fromBeyond, (x) => `${nameOf(x.b)} ← ${nameOf(x.a)}`), ", ") })} />
          </span>
        )}
      </p>
      <p className={sbn.note()}><RichMathText text={config.caveat} /></p>
    </div>
  );
}
