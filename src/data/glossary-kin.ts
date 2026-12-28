import glossaryKin from "./glossary-kin.json";

/**
 * Entries a learner wants to see together whatever chapter introduces them: a concept and its dual, converse or
 * negation, a definition and its main theorem, a notation and the concept it writes, the same idea in set theory and in
 * logic. Each family is read in its own order; smaller families are the closer kin.
 */
export const GLOSSARY_KIN_FAMILIES: readonly (readonly string[])[] = glossaryKin.families;

/**
 * Pairs whose meanings share a word in two different senses, like "petak" for a grid cell and for a tape square, or
 * name each other only in passing ("lebih kecil" said of numbers, not of sizes of sets). They are never related for
 * that word alone.
 */
export const UNRELATED_GLOSSARY_PAIRS: readonly (readonly string[])[] = glossaryKin.unrelated;

/**
 * Entries whose name is an everyday word in the other meanings, such as "Teorema", "Penerus" or "jika ... maka": a
 * meaning that uses the word is not naming the entry.
 */
export const UNREAD_GLOSSARY_NAMES: readonly string[] = glossaryKin.unreadNames;
