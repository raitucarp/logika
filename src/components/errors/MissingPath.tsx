"use client";

import React, { useSyncExternalStore } from "react";
import { countBy, flatMap, intersection, isEmpty, orderBy, sumBy, take, uniq, words } from "lodash-es";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import { errorScene as errorSceneStyles } from "./ErrorScene.styles";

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

const isLengthAboveMinTokenLength = ({ length }: string) => length >= MIN_TOKEN_LENGTH;

const tokensOf = (path: string) => {
  const addressWords = words(path.toLowerCase(), ADDRESS_WORD);
  return uniq(addressWords).filter(isLengthAboveMinTokenLength);
};

const readKeys = ({ keys }: PageHint) => keys;
const isScoreAboveZero = ({ score }: ScoredHint) => score > 0;
const readHint = ({ hint }: ScoredHint) => hint;

/**
 * Up to three pages sharing the most words with the missing address, each shared word weighted by how rare it
 * is among all pages (a word every page has, such as "himpunan", says little).
 */
const nearest = (path: string, hints: readonly PageHint[]): PageHint[] => {
  const tokens = tokensOf(path);
  const pagesPerWord = countBy(flatMap(hints, readKeys));
  const rarityOf = (sharedWord: string) => 1 / pagesPerWord[sharedWord];
  const scoreOf = (hint: PageHint): ScoredHint => {
    const sharedWords = intersection(tokens, hint.keys);
    return { hint, score: sumBy(sharedWords, rarityOf) };
  };
  const matchingHints = hints.map(scoreOf).filter(isScoreAboveZero);
  const rankedHints = orderBy(matchingHints, ["score"], ["desc"]);
  return take(rankedHints, MAX_SUGGESTIONS).map(readHint);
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
      <span className={errorSceneStyles.path()}>{quotedPath}</span>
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
  const renderSuggestionLink = ({ href, title }: PageHint) => (
    <AppLink key={href} href={href} className={suggestionClassName}>
      {title}
    </AppLink>
  );
  const suggestionLinks = suggestions.map(renderSuggestionLink);
  return (
    <div className={errorSceneStyles.suggest()}>
      <h2 className={errorSceneStyles.suggestHeading()}>{heading}</h2>
      <div className={errorSceneStyles.suggestList()}>{suggestionLinks}</div>
    </div>
  );
}
