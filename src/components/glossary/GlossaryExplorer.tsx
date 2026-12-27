"use client";

import React, { useMemo } from "react";
import { flatMap, map, replace, trim } from "lodash-es";
import pagesCopy from "@/data/copy/pages.json";
import { trackActivity } from "@/lib/analytics/activity";
import { useSearchReport } from "@/lib/analytics/use-search-report";
import { glossary as glossaryStyles } from "./Glossary.styles";
import { stagesOf } from "./glossary-stages";
import { GlossaryDeckControls } from "./GlossaryDeckControls";
import type { GlossaryDeckCard, GlossaryDeckGroup } from "./glossary-deck-data";
import { GlossaryStageChips, GlossaryStageList } from "./GlossaryStages";
import { GlossaryToolbar } from "./GlossaryToolbar";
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

const readSlug = ({ slug }: GlossaryDeckGroup) => slug;
const readCardId = ({ entry }: GlossaryDeckCard) => entry.id;
const readCardIds = ({ cards }: GlossaryDeckGroup) => map(cards, readCardId);

interface GlossaryExplorerProps {
  readonly groups: readonly GlossaryDeckGroup[];
}

/** The glossary with its search: every symbol and term, as a deck of cards per chapter, under the stages of the book. */
export function GlossaryExplorer({ groups }: GlossaryExplorerProps) {
  const { query, setQuery, kind, setKind, shownGroups, count, isSearching } = useGlossaryFilter(groups);
  useSearchReport(query, count);
  const { deckControl, openDeck, openAll, closeAll, forgetSearchClosures } = useGlossaryDecks(shownGroups, isSearching);
  const entryIds = useMemo(() => flatMap(groups, readCardIds), [groups]);
  const chapterSlugs = useMemo(() => map(groups, readSlug), [groups]);
  const hashTargets = { entryIds, chapterSlugs, openDeck };
  useGlossaryHash(hashTargets);
  const stages = useMemo(() => stagesOf(shownGroups), [shownGroups]);
  const changeQuery = (searchedText: string) => {
    forgetSearchClosures();
    setQuery(searchedText);
  };
  const chooseKind = (chosenKind: EntryKind) => {
    trackActivity("filter", { entry_kind: chosenKind });
    setKind(chosenKind);
  };
  const isEmpty = count === 0;
  const stageList = <GlossaryStageList stages={stages} deckControl={deckControl} isSearching={isSearching} />;
  const shownEntries = isEmpty ? <NothingFound query={query} /> : stageList;
  return (
    <>
      <GlossaryToolbar query={query} onQuery={changeQuery} kind={kind} onKind={chooseKind} count={count}>
        <GlossaryDeckControls onOpenAll={openAll} onCloseAll={closeAll} />
      </GlossaryToolbar>
      <GlossaryStageChips stages={stages} />
      {shownEntries}
    </>
  );
}
