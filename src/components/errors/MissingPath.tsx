"use client";

import React, { useSyncExternalStore } from "react";
import { countBy, flatMap, intersection, orderBy, sumBy, take, uniq, words } from "lodash-es";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import { errorScene as s } from "./ErrorScene.styles";

export interface PageHint {
  title: string;
  href: string;
  /** Slug words of the page and its chapter, matched against the words of the missing address. */
  keys: string[];
}

const tokensOf = (path: string) => uniq(words(path.toLowerCase(), /[a-z0-9]+/g)).filter((w) => w.length > 2);

/**
 * Up to three pages sharing the most words with the missing address, each shared word weighted by how rare it
 * is among all pages (a word every page has, such as "himpunan", says little).
 */
const nearest = (path: string, hints: PageHint[]): PageHint[] => {
  const tokens = tokensOf(path);
  const df = countBy(flatMap(hints, (hint) => hint.keys));
  const scored = hints.map((hint) => ({ hint, score: sumBy(intersection(tokens, hint.keys), (w) => 1 / df[w]) }));
  return take(orderBy(scored.filter((x) => x.score > 0), ["score"], ["desc"]), 3).map((x) => x.hint);
};

const decode = (raw: string) => {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};
const noSubscribe = () => () => {};

// A static host serves the same 404 page for every address, so the address is only known in the browser.
const useMissingPath = () =>
  useSyncExternalStore(
    noSubscribe,
    () => decode(window.location.pathname),
    () => null
  );

export function MissingFormula({ prefix, suffix }: { prefix: string; suffix: string }) {
  const path = useMissingPath();
  return (
    <>
      <span>{prefix}</span>
      <span className={s.path()}>{`"${path ?? "…"}"`}</span>
      <span>{suffix}</span>
    </>
  );
}

export function NearestPages({ heading, hints }: { heading: string; hints: PageHint[] }) {
  const path = useMissingPath();
  const found = path && !path.startsWith("/images/") ? nearest(path, hints) : [];
  if (found.length === 0) return null;
  return (
    <div className={s.suggest()}>
      <h2 className={s.suggestHeading()}>{heading}</h2>
      <div className={s.suggestList()}>
        {found.map((hint) => (
          <AppLink key={hint.href} href={hint.href} className={button({ variant: "subtle", size: "sm" })}>
            {hint.title}
          </AppLink>
        ))}
      </div>
    </div>
  );
}
