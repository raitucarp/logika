import { every, map, uniq } from "lodash-es";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/petunjuk-halaman.json/route";
import { nearest, type PageHint } from "@/components/errors/nearest-pages";
import { getLiveSections } from "@/data/catalog";
import { buildPageHints } from "@/lib/page-hints";

const readHref = ({ href }: PageHint) => href;
const hasKeys = ({ keys }: PageHint) => keys.length > 0;

describe("the pages a missing address is matched against", () => {
  it("lists every open topic once, each with words to match", () => {
    const hints = buildPageHints();
    expect(hints).toHaveLength(getLiveSections().length);
    expect(uniq(map(hints, readHref))).toHaveLength(hints.length);
    expect(every(hints, hasKeys)).toBe(true);
  });

  it("is served as a file of its own, which still finds the topic a broken address meant", async () => {
    const servedHints: PageHint[] = await GET().json();
    expect(servedHints).toEqual(buildPageHints());
    expect(map(nearest("/paradoks-russell/", servedHints), readHref)).toContain(
      "/teori-himpunan-naif/himpunan/paradoks-russell"
    );
  });
});
