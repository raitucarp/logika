import React from "react";
import { GiTreasureMap, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { button, heading, pill, text } from "@/components/ui/recipes";
import { getLiveSections, getSectionUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { joinClassNames } from "@/lib/class-names";
import { HeroParallax } from "./HeroParallax";
import { homeHero as homeHeroStyles } from "./HomeHero.styles";

const {
  heroBadge,
  heroTitlePrefix,
  heroTitleHighlight,
  heroTitleSuffix,
  heroLead,
  primaryCta: primaryAction,
  secondaryCta: secondaryAction,
} = pagesCopy.home;
const CLASS_NAMES = {
  badge: joinClassNames(pill({ tone: "primary", size: "lg" }), "gap-2"),
  title: heading({ level: "hero" }),
  highlight: "gradient-ink-text",
  lead: text({ size: "lead" }),
  startLink: button({ variant: "hero", size: "lg" }),
  mapLink: button({ variant: "outline", size: "lg" }),
  mapIcon: "h-4 w-4 text-secondary",
} as const;

const HeroTitle = () => (
  <h1 className={CLASS_NAMES.title}>
    {heroTitlePrefix} <span className={CLASS_NAMES.highlight}>{heroTitleHighlight}</span>
    {heroTitleSuffix}
  </h1>
);

/** Two ways in: the first topic of the book, or the adventure map. */
function HeroLinks() {
  const [firstSection] = getLiveSections();
  const firstLandingUrl = getSectionUrl(firstSection, "landing");
  return (
    <div className={homeHeroStyles.ctas()}>
      <AppLink href={firstLandingUrl} className={CLASS_NAMES.startLink}>
        {primaryAction} <PiArrowRightBold className={ICON_SIZES.md} />
      </AppLink>
      <AppLink href={SITE_ROUTES.map} className={CLASS_NAMES.mapLink}>
        <GiTreasureMap className={CLASS_NAMES.mapIcon} /> {secondaryAction}
      </AppLink>
    </div>
  );
}

/** The small badge above the headline. */
function HeroBadge() {
  return (
    <span className={CLASS_NAMES.badge}>
      <GiSparkles className={ICON_SIZES.sm} /> {heroBadge}
    </span>
  );
}

/** The words of the opening: badge, question, lead and the two ways in. */
function HeroCopy() {
  return (
    <div className={homeHeroStyles.grid()}>
      <div className={homeHeroStyles.copy()}>
        <HeroBadge />
        <HeroTitle />
        <p className={CLASS_NAMES.lead}>{heroLead}</p>
        <HeroLinks />
      </div>
    </div>
  );
}

interface HeroSectionProps {
  readonly children: React.ReactNode;
}

function HeroSection({ children }: HeroSectionProps) {
  return <section className={homeHeroStyles.section()}>{children}</section>;
}

/** The home page's opening: the question, two ways in, and the whole archipelago of logic behind it. */
export function HomeHero() {
  return (
    <HeroSection>
      <HeroCopy />
      <HeroParallax />
    </HeroSection>
  );
}
