import { replace } from "lodash-es";
import { normalizeInlineLatex } from "@/components/math/latex-normalizer";
import type { GlossaryEntry } from "@/data/glossary";

const INLINE_MATH = /\$([^$]+)\$/g;
const readableMath = (_: string, tex: string) => normalizeInlineLatex(tex);

/** The meaning as plain text, its formulas written with ordinary characters. */
export const plainMeaning = ({ meaning }: GlossaryEntry) => replace(meaning, INLINE_MATH, readableMath);
