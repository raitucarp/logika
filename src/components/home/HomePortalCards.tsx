import React from "react";
import { GiTreasureMap, GiTrophyCup } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { GAMIFIED, ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { routeLookOf } from "@/components/navigation/route-looks";
import { AppLink } from "@/components/ui/primitives";
import { button, container, coverImage, flexBox, heading, surface, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { joinClassNames } from "@/lib/class-names";
import { homePortal as homePortalStyles } from "./HomePortalCards.styles";

const { portal } = pagesCopy.home;
/** The same icons the header gives these pages. */
const { icon: ProfileIcon } = routeLookOf(SITE_ROUTES.profile);
const { icon: ReviewIcon } = routeLookOf(SITE_ROUTES.review);
const { icon: CatalogIcon } = routeLookOf(SITE_ROUTES.catalog);
const CLASS_NAMES = {
  section: container({ className: "pb-16" }),
  mapCard: surface({ interactive: true, clip: true, className: homePortalStyles.mapCard() }),
  mapImage: coverImage({ className: "absolute inset-0" }),
  mapHeading: heading({ level: "title", className: "text-white" }),
  mapDescription: "max-w-lg text-sm text-white/95",
  progressCard: surface({ ambient: true, padding: "lg", className: homePortalStyles.progressCard() }),
  progressCopy: "space-y-3",
  progressHeading: heading({ level: "title" }),
  progressDescription: text({ className: GAMIFIED }),
  progressLinks: flexBox({ wrap: true, align: "none", gap: "2.5" }),
  profileLink: joinClassNames(
    button({ variant: "secondary", size: "mdPadded" }),
    homePortalStyles.profileCallToAction(),
    GAMIFIED
  ),
  catalogLink: button({ variant: "outline", size: "mdPadded" }),
} as const;

/**
 * The whole card is one link to the map, its words over the map's picture. The picture is the full 3200 px
 * map (about 405 KB) and sits below the topics, so it waits until the reader scrolls near it; a lazy image
 * also keeps React from preloading it, where it would compete with the hero on the first screen.
 */
const MapCard = () => (
  <AppLink href={SITE_ROUTES.map} className={CLASS_NAMES.mapCard}>
    <img
      src={portal.mapImage}
      alt={portal.mapImageAlt}
      title={portal.mapImageAlt}
      loading={LAZY_LOADING}
      className={CLASS_NAMES.mapImage}
    />
    <div className={homePortalStyles.mapScrim()} />
    <div className={homePortalStyles.mapBody()}>
      <span className={homePortalStyles.mapBadge()}>
        <GiTreasureMap className={ICON_SIZES.sm} /> {portal.mapBadge}
      </span>
      <h2 className={CLASS_NAMES.mapHeading}>{portal.mapHeading}</h2>
      <p className={CLASS_NAMES.mapDescription}>{portal.mapDescription}</p>
      <span className={homePortalStyles.mapCallToAction()}>
        {portal.mapCta} <PiArrowRightBold className={ICON_SIZES.md} />
      </span>
    </div>
  </AppLink>
);

const ProgressLinks = () => (
  <div className={CLASS_NAMES.progressLinks}>
    <AppLink href={SITE_ROUTES.profile} className={CLASS_NAMES.profileLink}>
      <ProfileIcon className={ICON_SIZES.md} /> {portal.profileCta}
    </AppLink>
    <AppLink href={SITE_ROUTES.review} className={CLASS_NAMES.catalogLink}>
      <ReviewIcon className={ICON_SIZES.md} /> {portal.reviewCta}
    </AppLink>
    <AppLink href={SITE_ROUTES.catalog} className={CLASS_NAMES.catalogLink}>
      <CatalogIcon className={ICON_SIZES.md} /> {portal.catalogCta}
    </AppLink>
  </div>
);

const ProgressCard = () => (
  <div className={CLASS_NAMES.progressCard}>
    <div className={CLASS_NAMES.progressCopy}>
      <span className={homePortalStyles.progressBadge({ className: GAMIFIED })}>
        <GiTrophyCup className={ICON_SIZES.md} /> {portal.progressBadge}
      </span>
      <h2 className={CLASS_NAMES.progressHeading}>{portal.progressHeading}</h2>
      <p className={CLASS_NAMES.progressDescription}>{portal.progressDescription}</p>
    </div>
    <ProgressLinks />
  </div>
);

interface PortalSectionProps {
  readonly children: React.ReactNode;
}

const PortalSection = ({ children }: PortalSectionProps) => (
  <section className={CLASS_NAMES.section}>
    <div className={homePortalStyles.grid()}>{children}</div>
  </section>
);

/** Two doors below the topics: the adventure map, and the reader's own progress and the full catalog. */
export const HomePortalCards = () => (
  <PortalSection>
    <MapCard />
    <ProgressCard />
  </PortalSection>
);
