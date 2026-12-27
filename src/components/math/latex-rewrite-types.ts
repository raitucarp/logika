/** What a match becomes: a fixed text, or text worked out from the match and its groups. */
type LatexReplacement = string | ((matched: string, ...groups: string[]) => string);

/** A pattern and what each match becomes. */
export type LatexRewrite = readonly [RegExp, LatexReplacement];
