import React from "react";
import { PiBookOpenTextDuotone } from "react-icons/pi";
import { GiCompass, GiSparkles } from "react-icons/gi";
import { ICON_SIZES, NEW_TAB_LINK } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { surface, text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import navCopy from "@/data/copy/navigation.json";
import site from "@/data/copy/site.json";
import { SITE_ROUTES } from "@/data/routes";
import { about as s } from "./page.styles";

const { hero, creator, sourceCredit } = aboutCopy;
const { name: brandName } = navCopy.brand;
const SITE_HOST = new URL(site.baseUrl).host;
const CLASS_NAMES = {
  hero: surface({ padding: "xl", className: s.hero() }),
  heroCopy: "space-y-4 lg:col-span-7",
  heroMedia: "lg:col-span-5",
  heroFrame: surface({ radius: "2xl", padding: "frame", clip: true }),
  lead: text({ className: "sm:text-base" }),
  handle: "text-primary",
  credit: surface({ variant: "inset", padding: "lg", className: s.credit() }),
  creditCopy: "space-y-2",
  creditHeading: "font-display text-2xl font-bold",
  mapLink: s.cta({ tone: "secondary" }),
  profileLink: s.cta({ tone: "outline" }),
} as const;

/** What the site is and who makes it. */
const HeroLead = () => (
  <p className={CLASS_NAMES.lead}>
    <strong>{brandName}</strong> (<code>{SITE_HOST}</code>) {hero.leadPrefix}{" "}
    <strong>{creator.name}</strong> (<strong className={CLASS_NAMES.handle}>{creator.handle}</strong>), {hero.leadSuffix}
  </p>
);

const HeroPicture = () => (
  <div className={CLASS_NAMES.heroMedia}>
    <div className={CLASS_NAMES.heroFrame}>
      <img src={hero.image} alt={hero.imageAlt} className={s.heroImage()} />
    </div>
  </div>
);

/** The page's opening: a badge, the question it answers and a picture. */
export const AboutHero = () => (
  <header className={CLASS_NAMES.hero}>
    <div className={CLASS_NAMES.heroCopy}>
      <span className={s.badge()}>
        <GiSparkles className={ICON_SIZES.sm} /> {hero.badge}
      </span>
      <h1 className={s.title()}>{hero.heading}</h1>
      <HeroLead />
    </div>
    <HeroPicture />
  </header>
);

/** A link that leaves the site, opened in a new tab. */
const ExternalLink = ({ href, label }: { readonly href: string; readonly label: string }) => (
  <a href={href} {...NEW_TAB_LINK} className={s.extLink()}>
    {label}
  </a>
);

/** Which textbook the site is built from, where its source lives, and its licence. */
const CreditText = () => (
  <p className={text()}>
    {sourceCredit.bodyPrefix}{" "}
    <ExternalLink href={sourceCredit.openLogicUrl} label={sourceCredit.openLogicLabel} />{" "}
    (
    <ExternalLink href={sourceCredit.repoUrl} label={sourceCredit.repoLabel} />
    ) {sourceCredit.licensePrefix}{" "}
    <ExternalLink href={sourceCredit.licenseUrl} label={sourceCredit.licenseLabel} />
    .
  </p>
);

const CreditLinks = () => (
  <div className={s.ctas()}>
    <AppLink href={SITE_ROUTES.map} className={CLASS_NAMES.mapLink}>
      <GiCompass className={ICON_SIZES.md} /> {sourceCredit.ctaMap}
    </AppLink>
    <AppLink href={SITE_ROUTES.profile} className={CLASS_NAMES.profileLink}>
      {sourceCredit.ctaProfile}
    </AppLink>
  </div>
);

/** Thanks to the Open Logic Project, with two ways on into the site. */
export const SourceCredit = () => (
  <section className={CLASS_NAMES.credit}>
    <div className={CLASS_NAMES.creditCopy}>
      <div className={s.creditBadge()}>
        <PiBookOpenTextDuotone className={ICON_SIZES.md} /> {sourceCredit.badge}
      </div>
      <h3 className={CLASS_NAMES.creditHeading}>{sourceCredit.heading}</h3>
      <CreditText />
    </div>
    <CreditLinks />
  </section>
);
