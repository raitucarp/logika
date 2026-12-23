import { includes, map, reject } from "lodash-es";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";

/** Where the glossary pictures live, as the browser asks for them. */
export const GLOSSARY_PICTURE_FOLDER = "/images/kamus";

/**
 * Entries whose picture is being redrawn: they show no picture until the new one is in place.
 * `tests/unit/lib/glossary-pictures.test.ts` checks that every other entry has its file.
 */
export const PENDING_GLOSSARY_PICTURE_IDS: readonly string[] = [
  "jika-dan-hanya-jika",
  "jika-maka",
  "bilangan-asli",
  "bilangan-bulat-positif",
  "dan",
  "atau",
  "komposisi",
];

const isPendingPicture = ({ id }: GlossaryEntry) => includes(PENDING_GLOSSARY_PICTURE_IDS, id);
const readEntryId = ({ id }: GlossaryEntry) => id;

/** Every entry that is shown with its picture. */
export const GLOSSARY_PICTURE_IDS: readonly string[] = map(reject(GLOSSARY_ENTRIES, isPendingPicture), readEntryId);

/** The picture's address, or nothing when the entry has none yet. */
export const glossaryPictureSource = (id: string) =>
  includes(GLOSSARY_PICTURE_IDS, id) ? `${GLOSSARY_PICTURE_FOLDER}/${id}.webp` : undefined;
