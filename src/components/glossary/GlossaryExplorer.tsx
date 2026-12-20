"use client";

import React from "react";
import pagesCopy from "@/data/copy/pages.json";
import { trackActivity } from "@/lib/analytics/activity";
import { useSearchReport } from "@/lib/analytics/use-search-report";
import { glossary as s } from "./Glossary.styles";
import { GlossaryCard } from "./GlossaryCard";
import type { GlossaryGroup } from "./glossaryData";
import { GlossaryToolbar } from "./GlossaryToolbar";
import { useGlossaryFilter, type EntryKind } from "./useGlossaryFilter";

const { chapterWord, jumpLabel, empty: emptyTemplate, emptyKind } = pagesCopy.kamus;

interface GlossaryGroupsProps {
  readonly groups: readonly GlossaryGroup[];
}

const anchorOf = ({ slug }: GlossaryGroup) => `bab-${slug}`;

/** Links down the page, one for each chapter that still has entries to show. */
function ChapterJumps({ groups }: GlossaryGroupsProps) {
  const jumpLinks = groups.map((group) => {
    const { slug, title } = group;
    const chapterHref = `#${anchorOf(group)}`;
    return (
      <a key={slug} href={chapterHref} className={s.jump()}>
        {title}
      </a>
    );
  });
  return (
    <nav aria-label={jumpLabel} className={s.jumps()}>
      {jumpLinks}
    </nav>
  );
}

function ChapterEntries({ group }: { readonly group: GlossaryGroup }) {
  const { title, cards } = group;
  const chapterName = `${chapterWord} ${title}`;
  const entryCards = cards.map((card) => <GlossaryCard key={card.entry.id} card={card} />);
  return (
    <section id={anchorOf(group)} className={s.group()}>
      <h2 className={s.groupTitle()}>{chapterName}</h2>
      <div className={s.grid()}>{entryCards}</div>
    </section>
  );
}

function NothingFound({ query }: { readonly query: string }) {
  const searchedText = query.trim();
  const emptyLine = searchedText ? emptyTemplate.replace("{q}", searchedText) : emptyKind;
  return <p className={s.empty()}>{emptyLine}</p>;
}

/** The glossary with its search: every symbol and term, grouped by the chapter that introduces it. */
export function GlossaryExplorer({ groups }: GlossaryGroupsProps) {
  const { query, setQuery, kind, setKind, shownGroups, count } = useGlossaryFilter(groups);
  useSearchReport(query, count);
  const chooseKind = (chosenKind: EntryKind) => {
    trackActivity("filter", { entry_kind: chosenKind });
    setKind(chosenKind);
  };
  const isEmpty = count === 0;
  const chapterSections = shownGroups.map((group) => <ChapterEntries key={group.slug} group={group} />);
  const shownEntries = isEmpty ? <NothingFound query={query} /> : chapterSections;
  return (
    <>
      <GlossaryToolbar query={query} onQuery={setQuery} kind={kind} onKind={chooseKind} count={count} />
      <ChapterJumps groups={shownGroups} />
      <div className={s.groups()}>{shownEntries}</div>
    </>
  );
}
