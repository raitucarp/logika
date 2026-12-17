"use client";

import React, { useSyncExternalStore } from "react";
import { countBy, flatMap, intersection, isEmpty, orderBy, sumBy, take, uniq, words } from "lodash-es";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import { errorScene as s } from "./ErrorScene.styles";

export interface PageHint {
  readonly title: string;
  readonly href: string;
  /** Slug words of the page and its chapter, matched against the words of the missing address. */
  readonly keys: readonly string[];
}

interface ScoredHint {
  readonly hint: PageHint;
  readonly score: number;
}

const MIN_TOKEN_LENGTH = 3;
const MAX_SUGGESTIONS = 3;
const ADDRESS_WORD = /[a-z0-9]+/g;
/** Missing pictures are not pages: no suggestions for them. */
const IMAGE_PATH_PREFIX = "/images/";
const PATH_PLACEHOLDER = "…";

const tokensOf = (path: string) => {
  const addressWords = words(path.toLowerCase(), ADDRESS_WORD);
  return uniq(addressWords).filter(({ length }) => length >= MIN_TOKEN_LENGTH);
};

/**
 * Up to three pages sharing the most words with the missing address, each shared word weighted by how rare it
 * is among all pages (a word every page has, such as "himpunan", says little).
 */
const nearest = (path: string, hints: readonly PageHint[]): PageHint[] => {
  const tokens = tokensOf(path);
  const pagesPerWord = countBy(flatMap(hints, ({ keys }) => keys));
  const rarityOf = (sharedWord: string) => 1 / pagesPerWord[sharedWord];
  const scoreOf = (hint: PageHint): ScoredHint => {
    const sharedWords = intersection(tokens, hint.keys);
    return { hint, score: sumBy(sharedWords, rarityOf) };
  };
  const matchingHints = hints.map(scoreOf).filter(({ score }) => score > 0);
  const rankedHints = orderBy(matchingHints, ["score"], ["desc"]);
  return take(rankedHints, MAX_SUGGESTIONS).map(({ hint }) => hint);
};

const decode = (rawPath: string) => {
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return rawPath;
  }
};
const noSubscribe = () => () => {};
const currentPathOf = () => decode(window.location.pathname);
const noPathOnServer = () => null;

// A static host serves the same 404 page for every address, so the address is only known in the browser.
const useMissingPath = () => useSyncExternalStore(noSubscribe, currentPathOf, noPathOnServer);

interface MissingFormulaProps {
  readonly prefix: string;
  readonly suffix: string;
}

export function MissingFormula({ prefix, suffix }: MissingFormulaProps) {
  const missingPath = useMissingPath();
  const quotedPath = `"${missingPath ?? PATH_PLACEHOLDER}"`;
  return (
    <>
      <span>{prefix}</span>
      <span className={s.path()}>{quotedPath}</span>
      <span>{suffix}</span>
    </>
  );
}

const suggestionsFor = (missingPath: string | null, hints: readonly PageHint[]): PageHint[] => {
  const isUnknownOrImage = !missingPath || missingPath.startsWith(IMAGE_PATH_PREFIX);
  if (isUnknownOrImage) return [];
  return nearest(missingPath, hints);
};

interface NearestPagesProps {
  readonly heading: string;
  readonly hints: readonly PageHint[];
}

export function NearestPages({ heading, hints }: NearestPagesProps) {
  const missingPath = useMissingPath();
  const suggestions = suggestionsFor(missingPath, hints);
  if (isEmpty(suggestions)) return null;
  const suggestionClassName = button({ variant: "subtle", size: "sm" });
  const suggestionLinks = suggestions.map(({ href, title }) => (
    <AppLink key={href} href={href} className={suggestionClassName}>
      {title}
    </AppLink>
  ));
  return (
    <div className={s.suggest()}>
      <h2 className={s.suggestHeading()}>{heading}</h2>
      <div className={s.suggestList()}>{suggestionLinks}</div>
    </div>
  );
}
