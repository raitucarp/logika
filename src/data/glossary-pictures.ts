import { includes, map, reject } from "lodash-es";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import { PENDING_GLOSSARY_PICTURE_IDS } from "@/data/glossary-picture-source";

export {
  GLOSSARY_PICTURE_FOLDER,
  PENDING_GLOSSARY_PICTURE_IDS,
  glossaryPictureSource,
} from "@/data/glossary-picture-source";

const isPendingPicture = ({ id }: GlossaryEntry) => includes(PENDING_GLOSSARY_PICTURE_IDS, id);
const readEntryId = ({ id }: GlossaryEntry) => id;

/** Every entry that is shown with its picture. */
export const GLOSSARY_PICTURE_IDS: readonly string[] = map(reject(GLOSSARY_ENTRIES, isPendingPicture), readEntryId);
