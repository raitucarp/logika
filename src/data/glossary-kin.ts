import glossaryKin from "./glossary-kin.json";

/**
 * Entries that belong together whatever chapter introduces them, such as the connectives, or a connective and the set
 * operation built from it. Each family is read in its own order; smaller families are the closer kin.
 */
export const GLOSSARY_KIN_FAMILIES: readonly (readonly string[])[] = glossaryKin.families;

/**
 * Entries a chapter only borrows because it is the first to write them, like the connectives and quantifiers met in
 * the set chapters. They are related through their families and through meanings that name them, never merely for
 * standing next to another entry.
 */
export const BORROWED_GLOSSARY_IDS: readonly string[] = glossaryKin.borrowed;
