import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { difference, includes, map, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import {
  GLOSSARY_PICTURE_FOLDER,
  GLOSSARY_PICTURE_IDS,
  PENDING_GLOSSARY_PICTURE_IDS,
  glossaryPictureSource,
} from "@/data/glossary-pictures";

/** Every entry has its picture on disk, except the ones listed as pending; no picture is left without an entry. */
const PICTURE_FOLDER = path.join("public", GLOSSARY_PICTURE_FOLDER);
const PICTURE_EXTENSION = ".webp";
/**
 * The pending list may only shrink. Drop an id here every time its redrawn picture goes in, so an entry from a new
 * chapter cannot pass without its picture, not even by taking the place of one that was drawn.
 */
const EVER_PENDING_IDS: readonly string[] = ["jika-dan-hanya-jika", "dan", "atau"];

const readEntryId = ({ id }: GlossaryEntry) => id;
const ENTRY_IDS = map(GLOSSARY_ENTRIES, readEntryId);
const pictureFileOf = (id: string) => path.join(PICTURE_FOLDER, `${id}${PICTURE_EXTENSION}`);
const isMissingPicture = (id: string) => !existsSync(pictureFileOf(id));
const isPictureFile = (fileName: string) => fileName.endsWith(PICTURE_EXTENSION);
const idOfPictureFile = (fileName: string) => path.basename(fileName, PICTURE_EXTENSION);
const isEntryId = (id: string) => includes(ENTRY_IDS, id);
const pictureFileIds = () => map(readdirSync(PICTURE_FOLDER).filter(isPictureFile), idOfPictureFile);

describe("glossary pictures", () => {
  it("never lets the pending list grow or take in a new entry", () => {
    expect(difference(PENDING_GLOSSARY_PICTURE_IDS, EVER_PENDING_IDS)).toEqual([]);
  });

  it("lists only real entries as pending, each once", () => {
    expect(PENDING_GLOSSARY_PICTURE_IDS.filter(isEntryId)).toEqual(PENDING_GLOSSARY_PICTURE_IDS);
    expect(uniq(PENDING_GLOSSARY_PICTURE_IDS)).toHaveLength(PENDING_GLOSSARY_PICTURE_IDS.length);
  });

  it("shows a picture for every entry that is not pending", () => {
    expect(GLOSSARY_PICTURE_IDS).toEqual(difference(ENTRY_IDS, PENDING_GLOSSARY_PICTURE_IDS));
  });

  it("finds the file of every picture it shows", () => {
    expect(GLOSSARY_PICTURE_IDS.filter(isMissingPicture)).toEqual([]);
  });

  it("keeps no file without an entry, and no file for a pending entry", () => {
    const strayFileIds = difference(pictureFileIds(), GLOSSARY_PICTURE_IDS);
    expect(strayFileIds).toEqual([]);
  });

  it("gives a pending entry no picture address", () => {
    expect(PENDING_GLOSSARY_PICTURE_IDS.filter(glossaryPictureSource)).toEqual([]);
    expect(glossaryPictureSource("himpunan")).toBe(`${GLOSSARY_PICTURE_FOLDER}/himpunan${PICTURE_EXTENSION}`);
  });
});
