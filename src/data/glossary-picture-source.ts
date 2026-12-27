import { includes } from "lodash-es";

/** Where the glossary pictures live, as the browser asks for them. */
export const GLOSSARY_PICTURE_FOLDER = "/images/kamus";

/**
 * Entries whose picture is being redrawn: they show no picture until the new one is in place.
 * `tests/unit/lib/glossary-pictures.test.ts` checks that every other entry has its file.
 */
export const PENDING_GLOSSARY_PICTURE_IDS: readonly string[] = [];

/**
 * The picture's address, or nothing while the entry's picture is pending. It reads no entry list, so the cards in the
 * browser can ask for it without carrying the whole glossary with them.
 */
export const glossaryPictureSource = (id: string) =>
  includes(PENDING_GLOSSARY_PICTURE_IDS, id) ? undefined : `${GLOSSARY_PICTURE_FOLDER}/${id}.webp`;
