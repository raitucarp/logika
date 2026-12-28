import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { compact, flatMap, fromPairs, map, memoize, toPairs, uniq } from "lodash-es";
import { altFileNameOf, imageAltKeyOf, type ImageAlts } from "./image-alt-key";

/**
 * Text alternatives of the site's illustrations, one JSON file per image folder in `src/data/image-alts/`.
 * Read at build time on the server only: a page hands the few it needs to its client pictures through `ImageAltsProvider`.
 */
const ALTS_FOLDER = join(process.cwd(), "src", "data", "image-alts");

type FolderAlts = Readonly<Record<string, string>>;

function readFolderAltsFromDisk(folder: string): FolderAlts {
  const file = join(ALTS_FOLDER, altFileNameOf(folder));
  if (!existsSync(file)) return {};
  return JSON.parse(readFileSync(file, "utf8")) as FolderAlts;
}

const readFolderAlts = memoize(readFolderAltsFromDisk);

/** The written text alternative of a site image, or the fallback (usually its title) when none exists. */
export function imageAltOf(source: string, fallback: string): string {
  const key = imageAltKeyOf(source);
  if (!key) return fallback;
  return readFolderAlts(key.folder)[key.name] ?? fallback;
}

type AltPair = [string, string];

const keyedPairsOf = (folder: string): AltPair[] => {
  const keyPair = ([name, alt]: AltPair): AltPair => [`${folder}/${name}`, alt];
  return map(toPairs(readFolderAlts(folder)), keyPair);
};

/** Every text alternative in the given folders, for a page whose client pictures look theirs up. */
export function imageAltsOfFolders(folders: readonly string[]): ImageAlts {
  return fromPairs(flatMap(uniq(folders), keyedPairsOf));
}

const keyedPairOfSource = (source: string): AltPair | undefined => {
  const key = imageAltKeyOf(source);
  const alt = key ? readFolderAlts(key.folder)[key.name] : undefined;
  if (!key || !alt) return undefined;
  return [`${key.folder}/${key.name}`, alt];
};

/** The text alternatives of exactly these images, for a page that shows a few from many folders. */
export function imageAltsOfSources(sources: readonly string[]): ImageAlts {
  return fromPairs(compact(map(uniq(sources), keyedPairOfSource)));
}
