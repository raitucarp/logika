/** `/images/graf/hero.webp` → `graf/hero`: the key an image's text alternative is stored under. */
const IMAGE_SOURCE = /^\/images\/([a-z0-9-]+(?:\/[a-z0-9-]+)*)\/([a-z0-9-]+)\.(?:webp|png)$/;

/** The folder (nested ones as `ornaments/relasi`) and file name of a site image, or nothing for any other source. */
export function imageAltKeyOf(source: string): { readonly folder: string; readonly name: string } | undefined {
  const sourceMatch = source.match(IMAGE_SOURCE);
  if (!sourceMatch) return undefined;
  const [, folder, name] = sourceMatch;
  return { folder, name };
}

/** Text alternatives keyed `folder/name`, as handed from a page to the pictures inside it. */
export type ImageAlts = Readonly<Record<string, string>>;

/** The stored text alternative of an image, or the fallback when none is written yet. */
export function lookUpImageAlt(alts: ImageAlts, source: string, fallback: string): string {
  const key = imageAltKeyOf(source);
  if (!key) return fallback;
  return alts[`${key.folder}/${key.name}`] ?? fallback;
}

/** `ornaments/relasi` → `ornaments--relasi`: the JSON file in `src/data/image-alts/` holding a folder's descriptions. */
export const altFileNameOf = (folder: string): string => `${folder.replaceAll("/", "--")}.json`;
