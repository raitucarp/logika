import { describe, expect, it } from "vitest";
import { skillOwnership } from "@/lib/skills/ownership";
import { areRequirementsOwned, skillStanding, type OwnershipById } from "@/lib/skills/skill-tree";
import type { Skill, SkillEvidence, SkillSignals } from "@/lib/skills/skill-types";

const BASE_SKILL: Skill = {
  id: "bab.topik.a",
  name: "Juru Coba",
  section: "bab.topik",
  file: "content/bab/topik.tex",
  level: "menerapkan",
  kind: "kecil",
  requires: [],
  label: "Mencoba sesuatu",
  explanation: "Contoh saja.",
  jargon: "contoh",
  evidence: {},
};

interface SignalOverrides {
  readonly sectionLevel?: number;
  readonly isPublished?: boolean;
  readonly challengesSolved?: readonly string[];
  readonly gameStars?: SkillSignals["gameStars"];
  readonly reviewBoxes?: SkillSignals["reviewBoxes"];
}

const createSignals = ({
  sectionLevel = 1,
  isPublished = true,
  challengesSolved = [],
  gameStars = {},
  reviewBoxes = {},
}: SignalOverrides = {}): SkillSignals => {
  const readSectionLevel = () => sectionLevel;
  const readPublished = () => isPublished;
  return {
    sectionLevelOf: readSectionLevel,
    isPublished: readPublished,
    challengesSolved: new Set(challengesSolved),
    gameStars,
    reviewBoxes,
  };
};

const createSkill = (evidence: SkillEvidence, level: Skill["level"] = "menerapkan"): Skill => ({
  ...BASE_SKILL,
  evidence,
  level,
});

describe("skillOwnership", () => {
  it("is unpublished while the section is not out", () => {
    expect(skillOwnership(BASE_SKILL, createSignals({ isPublished: false }))).toBe("belum-terbit");
  });

  it("is untouched before any format of the section is done", () => {
    expect(skillOwnership(BASE_SKILL, createSignals({ sectionLevel: 0 }))).toBe("belum-disentuh");
  });

  it("needs proof besides reading when proof exists", () => {
    const skill = createSkill({ challenge: "chal-a" });
    expect(skillOwnership(skill, createSignals({ sectionLevel: 3 }))).toBe("dibangun");
    expect(skillOwnership(skill, createSignals({ challengesSolved: ["chal-a"] }))).toBe("dimiliki");
  });

  it("takes a game level at two stars, not one", () => {
    const skill = createSkill({ gameLevels: ["permainan/babak-1"] });
    const oneStar = createSignals({ gameStars: { permainan: { "babak-1": 1 } } });
    const twoStars = createSignals({ gameStars: { permainan: { "babak-1": 2 } } });
    expect(skillOwnership(skill, oneStar)).toBe("dibangun");
    expect(skillOwnership(skill, twoStars)).toBe("dimiliki");
  });

  it("takes review cards only when every card is in box two or higher", () => {
    const skill = createSkill({ reviewCards: ["kartu-a", "kartu-b"] });
    expect(skillOwnership(skill, createSignals({ reviewBoxes: { "kartu-a": 3, "kartu-b": 1 } }))).toBe("dibangun");
    expect(skillOwnership(skill, createSignals({ reviewBoxes: { "kartu-a": 3, "kartu-b": 2 } }))).toBe("dimiliki");
  });

  it("never lets recall alone prove a reasoning skill", () => {
    const skill = createSkill({ reviewCards: ["kartu-a"] }, "menalar");
    const remembered = { reviewBoxes: { "kartu-a": 5 } };
    expect(skillOwnership(skill, createSignals({ ...remembered, sectionLevel: 1 }))).toBe("dibangun");
    expect(skillOwnership(skill, createSignals({ ...remembered, sectionLevel: 2 }))).toBe("dimiliki");
  });

  it("owns a skill without usable proof once its section is understood", () => {
    expect(skillOwnership(BASE_SKILL, createSignals({ sectionLevel: 1 }))).toBe("dibangun");
    expect(skillOwnership(BASE_SKILL, createSignals({ sectionLevel: 2 }))).toBe("dimiliki");
  });
});

describe("skillStanding", () => {
  const gated: Skill = { ...BASE_SKILL, id: "c", requires: ["a"], requiresAny: ["b1", "b2"] };

  it("needs every required skill and one alternative", () => {
    expect(areRequirementsOwned(gated, { a: "dimiliki", b1: "dibangun", b2: "dimiliki" })).toBe(true);
    expect(areRequirementsOwned(gated, { a: "dimiliki", b1: "dibangun", b2: "dibangun" })).toBe(false);
    expect(areRequirementsOwned(gated, { a: "dibangun", b1: "dimiliki", b2: "dimiliki" })).toBe(false);
  });

  it("marks the next step, a shortcut, and what is not ready yet", () => {
    const met: OwnershipById = { a: "dimiliki", b1: "dimiliki" };
    const unmet: OwnershipById = { a: "belum-disentuh" };
    expect(skillStanding(gated, { ...met, c: "belum-disentuh" })).toBe("siap");
    expect(skillStanding(gated, { ...unmet, c: "belum-disentuh" })).toBe("belum-siap");
    expect(skillStanding(gated, { ...unmet, c: "dibangun" })).toBe("jalan-pintas");
    expect(skillStanding(gated, { ...met, c: "dibangun" })).toBe("dibangun");
    expect(skillStanding(gated, { ...unmet, c: "dimiliki" })).toBe("dimiliki");
  });
});
