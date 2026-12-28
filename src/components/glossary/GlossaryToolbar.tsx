import React from "react";
import { PiMagnifyingGlassBold, PiXBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES, IS_HIDDEN_FROM_READERS, STATUS_ROLE } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { glossary as glossaryStyles } from "./Glossary.styles";
import { ENTRY_KINDS, type EntryKind } from "./useGlossaryFilter";
import { replace, map } from "lodash-es";

type Option = "semua" | "simbol" | "istilah";

const { searchLabel, searchPlaceholder, searchClear, kindLabel, kinds, resultCount } = pagesCopy.kamus;
const NO_QUERY = "";
const KIND_GROUP_ROLE = "group";
const SEARCH_INPUT = { type: "search", placeholder: searchPlaceholder, "aria-label": searchLabel } as const;

interface GlossaryToolbarProps {
  readonly query: string;
  readonly onQuery: (query: string) => void;
  /** The reader is about to search. */
  readonly onSearchFocus: VoidFunction;
  readonly kind: EntryKind;
  readonly onKind: (kind: EntryKind) => void;
  readonly count: number;
  /** More controls, after the kinds. */
  readonly children?: React.ReactNode;
}

type ClearSearchProps = Pick<GlossaryToolbarProps, "query" | "onQuery">;

/** The clear button, shown only while there is something to clear. */
function ClearSearch({ query, onQuery }: ClearSearchProps) {
  if (!query) return null;
  const handleClear = () => onQuery(NO_QUERY);
  return (
    <button type={BUTTON_TYPE} onClick={handleClear} aria-label={searchClear} className={glossaryStyles.clear()}>
      <PiXBold className={ICON_SIZES.sm} />
    </button>
  );
}

type SearchFieldProps = Pick<GlossaryToolbarProps, "query" | "onQuery" | "onSearchFocus">;

function SearchField({ query, onQuery, onSearchFocus }: SearchFieldProps) {
  const handleChange = ({ target: { value } }: React.ChangeEvent<HTMLInputElement>) => onQuery(value);
  const inputClassName = glossaryStyles.input();
  return (
    <div className={glossaryStyles.search()}>
      <PiMagnifyingGlassBold className={glossaryStyles.searchIcon()} aria-hidden={IS_HIDDEN_FROM_READERS} />
      <input
        {...SEARCH_INPUT}
        value={query}
        onChange={handleChange}
        onFocus={onSearchFocus}
        className={inputClassName}
      />
      <ClearSearch query={query} onQuery={onQuery} />
    </div>
  );
}

interface KindButtonProps {
  readonly option: EntryKind;
  readonly isChosen: boolean;
  readonly onKind: (kind: EntryKind) => void;
}

function KindButton({ option, isChosen, onKind }: KindButtonProps) {
  const handleChoose = () => onKind(option);
  const className = glossaryStyles.kind({ chosen: isChosen });
  return (
    <button type={BUTTON_TYPE} aria-pressed={isChosen} onClick={handleChoose} className={className}>
      {kinds[option]}
    </button>
  );
}

interface KindGroupProps {
  readonly children: React.ReactNode;
}

const KindGroup = ({ children }: KindGroupProps) => (
  <div role={KIND_GROUP_ROLE} aria-label={kindLabel} className={glossaryStyles.kinds()}>
    {children}
  </div>
);

interface ResultCountProps {
  readonly countLine: string;
}

const ResultCount = ({ countLine }: ResultCountProps) => (
  <span className={glossaryStyles.count()} role={STATUS_ROLE}>
    {countLine}
  </span>
);

interface ToolbarFrameProps {
  readonly children: React.ReactNode;
}

const ToolbarFrame = ({ children }: ToolbarFrameProps) => <div className={glossaryStyles.toolbar()}>{children}</div>;

/** Search, the kind of entry to show, any further controls, and how many entries that leaves. */
export function GlossaryToolbar({
  query,
  onQuery,
  onSearchFocus,
  kind,
  onKind,
  count,
  children,
}: GlossaryToolbarProps) {
  const countLine = replace(resultCount, "{n}", String(count));
  const renderKindButton = (option: Option) => (
    <KindButton key={option} option={option} isChosen={kind === option} onKind={onKind} />
  );
  const kindButtons = map(ENTRY_KINDS, renderKindButton);
  return (
    <ToolbarFrame>
      <SearchField query={query} onQuery={onQuery} onSearchFocus={onSearchFocus} />
      <KindGroup>{kindButtons}</KindGroup>
      {children}
      <ResultCount countLine={countLine} />
    </ToolbarFrame>
  );
}
