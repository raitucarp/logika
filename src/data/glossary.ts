import himpunanEntries from "./glossary/himpunan.json";
import relasiEntries from "./glossary/relasi.json";
import fungsiEntries from "./glossary/fungsi.json";
import ukuranHimpunanEntries from "./glossary/ukuran-himpunan.json";
import aritmetisasiEntries from "./glossary/aritmetisasi.json";
import ketakhinggaanEntries from "./glossary/ketakhinggaan.json";
import sintaksDanSemantikEntries from "./glossary/sintaks-dan-semantik.json";

interface EntryBasics {
  /** Also the entry's anchor on the glossary page. */
  readonly id: string;
  /** Slug of the topic that introduces it. */
  readonly topic: string;
  readonly name: string;
  /** Plain words, with inline math between dollar signs. */
  readonly meaning: string;
  readonly english: string;
}

export interface SymbolEntry extends EntryBasics {
  readonly kind: "simbol";
  readonly tex: string;
  /** How the symbol is read aloud. */
  readonly reading: string;
}

export interface TermEntry extends EntryBasics {
  readonly kind: "istilah";
}

export type GlossaryEntry = SymbolEntry | TermEntry;

/*
 * JSON imports widen `kind` to a plain string, so the files are given their declared shape here once;
 * `tests/unit/lib/glossary.test.ts` checks every entry against it.
 */
const ENTRY_FILES = [
  himpunanEntries,
  relasiEntries,
  fungsiEntries,
  ukuranHimpunanEntries,
  aritmetisasiEntries,
  ketakhinggaanEntries,
  sintaksDanSemantikEntries,
];

/** Every symbol and term, in the order the topics introduce them. */
export const GLOSSARY_ENTRIES: readonly GlossaryEntry[] = ENTRY_FILES.flat() as GlossaryEntry[];
