import React from "react";
import { PiBookOpenTextDuotone } from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import { routeLookOf } from "@/components/navigation/route-looks";
import { ICON_SIZES, NEW_TAB_LINK } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { heading, surface, text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import navigationCopy from "@/data/copy/navigation.json";
import site from "@/data/copy/site.json";
import { SITE_ROUTES } from "@/data/routes";
import { about as aboutStyles } from "./page.styles";

const { hero, creator, sourceCredit } = aboutCopy;
const { name: brandName } = navigationCopy.brand;
const SITE_HOST = new URL(site.baseUrl).host;
/** The same icons the header gives these pages. */
const { icon: MapIcon } = routeLookOf(SITE_ROUTES.map);
const { icon: ProfileIcon } = routeLookOf(SITE_ROUTES.profile);
const CLASS_NAMES = {
  hero: surface({ padding: "xl", className: aboutStyles.hero() }),
  heroCopy: "space-y-4 lg:col-span-7",
  heroMedia: "lg:col-span-5",
  heroFrame: surface({ radius: "2xl", padding: "frame", clip: true }),
  lead: text({ className: "sm:text-base" }),
  handle: "text-primary",
  credit: surface({ variant: "inset", padding: "lg", className: aboutStyles.credit() }),
  creditCopy: "space-y-2",
  creditHeading: heading({ level: "2xl" }),
  mapLink: aboutStyles.callToAction({ tone: "secondary" }),
  profileLink: aboutStyles.callToAction({ tone: "outline" }),
} as const;

/** What the site is and who makes it. */
const HeroLead = () => (
  <p className={CLASS_NAMES.lead}>
    <strong>{brandName}</strong> (<code>{SITE_HOST}</code>) {hero.leadPrefix} <strong>{creator.name}</strong> (
    <strong className={CLASS_NAMES.handle}>{creator.handle}</strong>), {hero.leadSuffix}
  </p>
);

const HeroPicture = () => (
  <div className={CLASS_NAMES.heroMedia}>
    <div className={CLASS_NAMES.heroFrame}>
      <img src={hero.image} alt={hero.imageAlt} title={hero.imageAlt} className={aboutStyles.heroImage()} />
    </div>
  </div>
);

const HeroCopy = () => (
  <div className={CLASS_NAMES.heroCopy}>
    <span className={aboutStyles.badge()}>
      <GiSparkles className={ICON_SIZES.sm} /> {hero.badge}
    </span>
    <h1 className={aboutStyles.title()}>{hero.heading}</h1>
    <HeroLead />
  </div>
);

type WrapperProps = React.PropsWithChildren;

const HeroHeader = ({ children }: WrapperProps) => <header className={CLASS_NAMES.hero}>{children}</header>;

/** The page's opening: a badge, the question it answers and a picture. */
export const AboutHero = () => (
  <HeroHeader>
    <HeroCopy />
    <HeroPicture />
  </HeroHeader>
);

interface ExternalLinkProps {
  readonly href: string;
  readonly label: string;
}

/** A link that leaves the site, opened in a new tab. */
const ExternalLink = ({ href, label }: ExternalLinkProps) => (
  <a href={href} {...NEW_TAB_LINK} className={aboutStyles.externalLink()}>
    {label}
  </a>
);

/** Which textbook the site is built from, where its source lives, and its licence. */
const CreditText = () => (
  <p className={text()}>
    {sourceCredit.bodyPrefix} <ExternalLink href={sourceCredit.openLogicUrl} label={sourceCredit.openLogicLabel} /> (
    <ExternalLink href={sourceCredit.repoUrl} label={sourceCredit.repoLabel} />) {sourceCredit.licensePrefix}{" "}
    <ExternalLink href={sourceCredit.licenseUrl} label={sourceCredit.licenseLabel} />.
  </p>
);

const CreditLinks = () => (
  <div className={aboutStyles.ctas()}>
    <AppLink href={SITE_ROUTES.map} className={CLASS_NAMES.mapLink}>
      <MapIcon className={ICON_SIZES.md} /> {sourceCredit.ctaMap}
    </AppLink>
    <AppLink href={SITE_ROUTES.profile} className={CLASS_NAMES.profileLink}>
      <ProfileIcon className={ICON_SIZES.md} /> {sourceCredit.ctaProfile}
    </AppLink>
  </div>
);

const CreditCopy = () => (
  <div className={CLASS_NAMES.creditCopy}>
    <div className={aboutStyles.creditBadge()}>
      <PiBookOpenTextDuotone className={ICON_SIZES.md} /> {sourceCredit.badge}
    </div>
    <h3 className={CLASS_NAMES.creditHeading}>{sourceCredit.heading}</h3>
    <CreditText />
  </div>
);

const CreditSection = ({ children }: WrapperProps) => <section className={CLASS_NAMES.credit}>{children}</section>;

/** Thanks to the Open Logic Project, with two ways on into the site. */
export const SourceCredit = () => (
  <CreditSection>
    <CreditCopy />
    <CreditLinks />
  </CreditSection>
);
