/** Accents, but not the slash that turns ∈ into ∉ and = into ≠. */
const ACCENT_MARK = /(?!\u0338)\p{M}/gu;

/** Lower-cased, accent-free text, so a search for "schroder" finds "Schröder". */
export const foldText = (text: string) => text.normalize("NFD").replace(ACCENT_MARK, "").normalize("NFC").toLowerCase();
