"use client";

import React, { useSyncExternalStore } from "react";
import { isEmpty, map, startsWith } from "lodash-es";
import { routeLookOf } from "@/components/navigation/route-looks";
import { ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { button } from "@/components/ui/recipes";
import { errorScene as errorSceneStyles } from "./ErrorScene.styles";
import { nearest, type PageHint } from "./nearest-pages";
import { usePageHints } from "./usePageHints";

export type { PageHint } from "./nearest-pages";

/** Missing pictures are not pages: no suggestions for them. */
const IMAGE_PATH_PREFIX = "/images/";
const PATH_PLACEHOLDER = "…";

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

interface FormulaPartsProps extends MissingFormulaProps {
  readonly quotedPath: string;
}

const PATH_CLASS_NAME = errorSceneStyles.path();

const FormulaParts = ({ prefix, quotedPath, suffix }: FormulaPartsProps) => (
  <>
    <span>{prefix}</span>
    <span className={PATH_CLASS_NAME}>{quotedPath}</span>
    <span>{suffix}</span>
  </>
);

export function MissingFormula({ prefix, suffix }: MissingFormulaProps) {
  const missingPath = useMissingPath();
  const quotedPath = `"${missingPath ?? PATH_PLACEHOLDER}"`;
  return <FormulaParts prefix={prefix} quotedPath={quotedPath} suffix={suffix} />;
}

/** A known address that is not a picture is worth suggesting pages for. */
const isSuggestable = (missingPath: string | null): missingPath is string =>
  Boolean(missingPath) && !startsWith(missingPath ?? "", IMAGE_PATH_PREFIX);

const suggestionsFor = (missingPath: string | null, hints: readonly PageHint[]): PageHint[] =>
  isSuggestable(missingPath) ? nearest(missingPath, hints) : [];

interface NearestPagesProps {
  readonly heading: string;
}

interface SuggestionPanelProps {
  readonly heading: string;
  readonly children: React.ReactNode;
}

const SuggestionPanel = ({ heading, children }: SuggestionPanelProps) => (
  <div className={errorSceneStyles.suggest()}>
    <h2 className={errorSceneStyles.suggestHeading()}>{heading}</h2>
    <div className={errorSceneStyles.suggestList()}>{children}</div>
  </div>
);

export function NearestPages({ heading }: NearestPagesProps) {
  const missingPath = useMissingPath();
  const hints = usePageHints(isSuggestable(missingPath));
  const suggestions = suggestionsFor(missingPath, hints);
  if (isEmpty(suggestions)) return null;
  const suggestionClassName = button({ variant: "subtle", size: "sm" });
  const renderSuggestionLink = ({ href, title }: PageHint) => {
    const { icon: PageIcon } = routeLookOf(href);
    return (
      <AppLink key={href} href={href} className={suggestionClassName}>
        <PageIcon className={ICON_SIZES.md} aria-hidden={IS_HIDDEN_FROM_READERS} />
        {title}
      </AppLink>
    );
  };
  const suggestionLinks = map(suggestions, renderSuggestionLink);
  return <SuggestionPanel heading={heading}>{suggestionLinks}</SuggestionPanel>;
}
