import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { difference, filter, flatMap, keys, map, toPairs } from "lodash-es";
import { describe, expect, it } from "vitest";
import { altFileNameOf } from "@/lib/image-alts/image-alt-key";
import { imageAltOf, imageAltsOfSources } from "@/lib/image-alts/image-alts";

const IMAGES = join(process.cwd(), "public", "images");
const ALTS = join(process.cwd(), "src", "data", "image-alts");
/** Folders whose pictures are described elsewhere (Kamus, badges), are not pictures (textures), or are vector logos. */
const DESCRIBED_ELSEWHERE = ["kamus", "badges", "tekstur", "logo"];
const PICTURE_FILE = /\.(?:webp|png)$/;
/** Cut-outs the home spotlight lifts from the hero; the hero itself is described once, as a whole. */
const SPOTLIGHT = "spot";
const SAID_BY_SCREEN_READERS = /^(?:Gambar|Ilustrasi|Foto|Lukisan)\b/;
const STRAIGHT_DOUBLE_QUOTE = /"/;
const LATEX_COMMAND = /\\[a-zA-Z]/;
const SHORTEST_ALT = 30;
const LONGEST_ALT = 300;

type AltEntry = readonly [string, string];

const isFolder = (name: string) => !DESCRIBED_ELSEWHERE.includes(name) && !PICTURE_FILE.test(name);
const isSubfolder = (name: string) => !name.includes(".") && name !== SPOTLIGHT;
const nestedFolders = (folder: string) => {
  const nestedName = (name: string) => `${folder}/${name}`;
  return [folder, ...map(filter(readdirSync(join(IMAGES, folder)), isSubfolder), nestedName)];
};
const pictureFolders = flatMap(filter(readdirSync(IMAGES), isFolder), nestedFolders);
const stripExtension = (file: string) => file.replace(PICTURE_FILE, "");
const isPicture = (file: string) => PICTURE_FILE.test(file);
const picturesIn = (folder: string) => map(filter(readdirSync(join(IMAGES, folder)), isPicture), stripExtension);
const altsIn = (folder: string): Record<string, string> => {
  const file = join(ALTS, altFileNameOf(folder));
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
};
const entriesIn = (folder: string): AltEntry[] => {
  const keyEntry = ([name, alt]: [string, string]): AltEntry => [`${folder}/${name}`, alt];
  return map(toPairs(altsIn(folder)), keyEntry);
};
const allEntries = flatMap(pictureFolders, entriesIn);

describe("text alternatives of the site's pictures", () => {
  it.each(pictureFolders)("cover every picture in %s, and only pictures that exist", (folder) => {
    const pictures = picturesIn(folder);
    const described = keys(altsIn(folder));
    expect(difference(pictures, described)).toEqual([]);
    expect(difference(described, pictures)).toEqual([]);
  });

  it.each(allEntries)("describe %s without what a screen reader already says", (_key, alt) => {
    expect(alt.length).toBeGreaterThanOrEqual(SHORTEST_ALT);
    expect(alt.length).toBeLessThanOrEqual(LONGEST_ALT);
    expect(alt).not.toMatch(SAID_BY_SCREEN_READERS);
    expect(alt).not.toMatch(STRAIGHT_DOUBLE_QUOTE);
    expect(alt).not.toMatch(LATEX_COMMAND);
  });

  it("are looked up by the picture's address, falling back to the title", () => {
    const [[key, alt]] = allEntries;
    const source = `/images/${key}.webp`;
    expect(imageAltOf(source, "judul")).toBe(alt);
    expect(imageAltOf("/images/tak-ada/apa-pun.webp", "judul")).toBe("judul");
    expect(imageAltsOfSources([source])).toEqual({ [key]: alt });
  });
});
