import { describe, expect, it } from "vitest";
import { keys, sortBy, toPairs } from "lodash-es";
import partClasses from "@/data/curriculum/part-classes.json";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { JARGON_PATTERN } from "./skills-fixture";

const { view, partAbility } = skilltreeCopy;
/** Each part ability continues "Sekarang kamu bisa ...", so it opens with a verb in small letters. */
const VERB_START = /^(me|ber|ter)\p{Ll}+/u;
/** The opening speaks about abilities, never about the source texts behind the chapters. */
const SOURCE_WORDS = /openlogic|\.tex|naskah/iu;
const OPENING_LINES = [view.lead, view.subtitle, view.ownershipRule, view.ownedLine];

describe("teks pembuka Pohon Kemahiran", () => {
  it.each(OPENING_LINES)("bicara tentang kemampuan tanpa jargon atau naskah sumber: %s", (line) => {
    expect(line).not.toMatch(JARGON_PATTERN);
    expect(line).not.toMatch(SOURCE_WORDS);
  });

  it("menyisakan tempat untuk hitungan kemampuan milik pembaca", () => {
    expect(view.ownedLine).toContain("{owned}");
    expect(view.ownedLine).toContain("{total}");
  });
});

describe("kemampuan per bagian", () => {
  it("ada tepat satu untuk setiap gelar bagian", () => {
    expect(sortBy(keys(partAbility))).toEqual(sortBy(keys(partClasses)));
  });

  it.each(toPairs(partAbility))('%s menyambung kalimat "Sekarang kamu bisa ..." tanpa jargon', (_, ability) => {
    expect(ability).toMatch(VERB_START);
    expect(ability).not.toMatch(JARGON_PATTERN);
    expect(ability).not.toMatch(/\.$/u);
  });
});
