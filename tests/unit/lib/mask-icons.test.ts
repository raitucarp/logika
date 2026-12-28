import { readFileSync } from "node:fs";
import { map, values } from "lodash-es";
import { describe, expect, it } from "vitest";
import { routeLookOf, type RouteLook } from "@/components/navigation/route-looks";
import maskIcons from "@/data/mask-icons.json";
import { SITE_ROUTES } from "@/data/routes";
import { maskIconCss } from "../../../scripts/icons/mask-icon-css.mjs";

const STYLESHEET = "src/app/mask-icons.css";
const BOOK_PAGE = "/teori-himpunan-naif/";

const iconNameOf = ({ icon }: RouteLook) => icon.name;
const maskSourceOf = ({ mask }: RouteLook) => maskIcons[mask];

describe("mask icons", () => {
  it("keeps the stylesheet in step with the icon list", () => {
    const stylesheet = readFileSync(STYLESHEET, "utf8");
    expect(stylesheet).toBe(maskIconCss());
  });

  it("draws every page's mask from the same Game Icon as its inline icon", () => {
    const looks = map([...values(SITE_ROUTES), BOOK_PAGE], routeLookOf);
    expect(map(looks, maskSourceOf)).toEqual(map(looks, iconNameOf));
  });
});
