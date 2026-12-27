import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { filter, keys } from "lodash-es";
import { describe, expect, it } from "vitest";
import recorded from "./texture-sizes.json";

/*
 * The service worker answers /images/tekstur/ from its cache without asking the network again, so a map re-derived
 * under the same name would never reach a returning reader. This test fails when a served map changes or disappears;
 * the fix is to bump TEXTURES_VERSION in public/sw.js and record the sizes again (texturesVersion here must match).
 */
type RecordedTextures = { texturesVersion: string; sizes: Record<string, number> };

const PUBLIC_FOLDER = join(process.cwd(), "public");
const SERVICE_WORKER = join(PUBLIC_FOLDER, "sw.js");
const TEXTURES_VERSION = /const TEXTURES_VERSION = "([^"]+)";/;
const { texturesVersion, sizes }: RecordedTextures = recorded;

const readServiceWorkerVersion = () => TEXTURES_VERSION.exec(readFileSync(SERVICE_WORKER, "utf8"))?.[1];
const fileOf = (servedPath: string) => join(PUBLIC_FOLDER, servedPath);
const isChanged = (servedPath: string) =>
  !existsSync(fileOf(servedPath)) || statSync(fileOf(servedPath)).size !== sizes[servedPath];

describe("cached texture maps", () => {
  it("records sizes for the same TEXTURES_VERSION the service worker uses", () => {
    expect(readServiceWorkerVersion()).toBe(texturesVersion);
  });

  it("keeps every recorded map as it was, so cached copies stay correct", () => {
    expect(filter(keys(sizes), isChanged)).toEqual([]);
  });
});
