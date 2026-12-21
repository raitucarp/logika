"use client";

import React from "react";
import pagesCopy from "@/data/copy/pages.json";
import { trackActivity } from "@/lib/analytics/activity";
import { useSearchReport } from "@/lib/analytics/use-search-report";
import { glossary as glossaryStyles } from "./Glossary.styles";
import { GlossaryCard } from "./GlossaryCard";
import type { GlossaryGroup, GlossaryCardData } from "./glossaryData";
import { GlossaryToolbar } from "./GlossaryToolbar";
import { useGlossaryFilter, type EntryKind } from "./useGlossaryFilter";
import { map, trim, replace } from "lodash-es";

const { chapterWord, jumpLabel, empty: emptyTemplate, emptyKind } = pagesCopy.kamus;

interface GlossaryGroupsProps {
  readonly groups: readonly GlossaryGroup[];
}

const anchorOf = ({ slug }: GlossaryGroup) => `bab-${slug}`;

/** Links down the page, one for each chapter that still has entries to show. */
function ChapterJumps({ groups }: GlossaryGroupsProps) {
  const renderGroup = (group: GlossaryGroup) => {
    const { slug, title } = group;
    const chapterHref = `#${anchorOf(group)}`;
    return (
      <a key={slug} href={chapterHref} className={glossaryStyles.jump()}>
        {title}
      </a>
    );
  };
  const jumpLinks = map(groups, renderGroup);
  return (
    <nav aria-label={jumpLabel} className={glossaryStyles.jumps()}>
      {jumpLinks}
    </nav>
  );
}

const renderEntryCard = (card: GlossaryCardData) => <GlossaryCard key={card.entry.id} card={card} />;

interface ChapterEntriesProps {
  readonly group: GlossaryGroup;
}

function ChapterEntries({ group }: ChapterEntriesProps) {
  const { title, cards } = group;
  const chapterName = `${chapterWord} ${title}`;
  const entryCards = map(cards, renderEntryCard);
  return (
    <section id={anchorOf(group)} className={glossaryStyles.group()}>
      <h2 className={glossaryStyles.groupTitle()}>{chapterName}</h2>
      <div className={glossaryStyles.grid()}>{entryCards}</div>
    </section>
  );
}

interface NothingFoundProps {
  readonly query: string;
}

function NothingFound({ query }: NothingFoundProps) {
  const searchedText = trim(query);
  const emptyLine = searchedText ? replace(emptyTemplate, "{q}", searchedText) : emptyKind;
  return <p className={glossaryStyles.empty()}>{emptyLine}</p>;
}

interface EntryGroupsProps {
  readonly children: React.ReactNode;
}

const EntryGroups = ({ children }: EntryGroupsProps) => <div className={glossaryStyles.groups()}>{children}</div>;

/** The glossary with its search: every symbol and term, grouped by the chapter that introduces it. */
export function GlossaryExplorer({ groups }: GlossaryGroupsProps) {
  const { query, setQuery, kind, setKind, shownGroups, count } = useGlossaryFilter(groups);
  useSearchReport(query, count);
  const chooseKind = (chosenKind: EntryKind) => {
    trackActivity("filter", { entry_kind: chosenKind });
    setKind(chosenKind);
  };
  const isEmpty = count === 0;
  const renderChapterSection = (group: GlossaryGroup) => <ChapterEntries key={group.slug} group={group} />;
  const chapterSections = map(shownGroups, renderChapterSection);
  const shownEntries = isEmpty ? <NothingFound query={query} /> : chapterSections;
  return (
    <>
      <GlossaryToolbar query={query} onQuery={setQuery} kind={kind} onKind={chooseKind} count={count} />
      <ChapterJumps groups={shownGroups} />
      <EntryGroups>{shownEntries}</EntryGroups>
    </>
  );
}
