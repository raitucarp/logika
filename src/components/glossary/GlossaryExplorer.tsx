"use client";

import React, { useMemo } from "react";
import { flatMap, map, replace, trim, values } from "lodash-es";
import pagesCopy from "@/data/copy/pages.json";
import { trackActivity } from "@/lib/analytics/activity";
import { useSearchReport } from "@/lib/analytics/use-search-report";
import { glossary as glossaryStyles } from "./Glossary.styles";
import { stagesOf } from "./glossary-stages";
import { GlossaryDeckControls } from "./GlossaryDeckControls";
import type { GlossaryDeckCard, GlossaryDeckCardsBySlug, GlossaryDeckSummary } from "./glossary-deck-data";
import { GlossaryStageChips, GlossaryStageList } from "./GlossaryStages";
import { GlossaryToolbar } from "./GlossaryToolbar";
import { useGlossaryCards } from "./useGlossaryCards";
import { useGlossaryDecks } from "./useGlossaryDecks";
import { useGlossaryFilter, type EntryKind } from "./useGlossaryFilter";
import { useGlossaryHash } from "./useGlossaryHash";

const { empty: emptyTemplate, emptyKind } = pagesCopy.kamus;

interface NothingFoundProps {
  readonly query: string;
}

function NothingFound({ query }: NothingFoundProps) {
  const searchedText = trim(query);
  const emptyLine = searchedText ? replace(emptyTemplate, "{q}", searchedText) : emptyKind;
  return <p className={glossaryStyles.empty()}>{emptyLine}</p>;
}

const readSlug = ({ slug }: GlossaryDeckSummary) => slug;
const readCardId = ({ entry }: GlossaryDeckCard) => entry.id;
const readCardIds = (cards: readonly GlossaryDeckCard[]) => map(cards, readCardId);
const entryIdsOf = (cardsBySlug?: GlossaryDeckCardsBySlug) =>
  cardsBySlug ? flatMap(values(cardsBySlug), readCardIds) : undefined;

interface GlossaryExplorerProps {
  /** Every deck as it is drawn closed; the cards themselves are fetched when the reader first needs them. */
  readonly groups: readonly GlossaryDeckSummary[];
}

/** The glossary with its search: every symbol and term, as a deck of cards per chapter, under the stages of the book. */
export function GlossaryExplorer({ groups }: GlossaryExplorerProps) {
  const { cardsBySlug, requestCards } = useGlossaryCards();
  const { query, setQuery, kind, setKind, shownGroups, count, isSearching } = useGlossaryFilter(groups, cardsBySlug);
  useSearchReport(query, count);
  const deckOptions = { shownGroups, isSearching, requestCards };
  const { deckControl, openDeck, openAll, closeAll, forgetSearchClosures } = useGlossaryDecks(deckOptions);
  const entryIds = useMemo(() => entryIdsOf(cardsBySlug), [cardsBySlug]);
  const chapterSlugs = useMemo(() => map(groups, readSlug), [groups]);
  const hashTargets = { entryIds, chapterSlugs, openDeck, requestCards };
  useGlossaryHash(hashTargets);
  const stages = useMemo(() => stagesOf(shownGroups), [shownGroups]);
  const changeQuery = (searchedText: string) => {
    requestCards();
    forgetSearchClosures();
    setQuery(searchedText);
  };
  const chooseKind = (chosenKind: EntryKind) => {
    trackActivity("filter", { entry_kind: chosenKind });
    requestCards();
    setKind(chosenKind);
  };
  const toolbarProps = { query, onQuery: changeQuery, onSearchFocus: requestCards, kind, onKind: chooseKind, count };
  const isEmpty = count === 0;
  const stageList = <GlossaryStageList stages={stages} deckControl={deckControl} isSearching={isSearching} />;
  const shownEntries = isEmpty ? <NothingFound query={query} /> : stageList;
  return (
    <>
      <GlossaryToolbar {...toolbarProps}>
        <GlossaryDeckControls onOpenAll={openAll} onCloseAll={closeAll} />
      </GlossaryToolbar>
      <GlossaryStageChips stages={stages} />
      {shownEntries}
    </>
  );
}
