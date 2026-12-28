import React from "react";
import { match } from "ts-pattern";
import { GiSparkles } from "react-icons/gi";
import { PiArrowRightBold, PiLockSimpleBold } from "react-icons/pi";
import { ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, coverImage, flexBox, heading, iconStyle, text } from "@/components/ui/recipes";
import { getSectionUrl, type PartNode, type SectionNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { joinClassNames } from "@/lib/class-names";
import { explore as exploreStyles } from "./page.styles";
import { filter, map, padStart } from "lodash-es";
import { imageAltOf } from "@/lib/image-alts/image-alts";

const {
  imageAltPrefix,
  stagePrefix,
  liveLabel,
  soonLabel,
  chapterUnit,
  sectionUnit,
  openPartCta: openPartLabel,
} = pagesCopy.jelajah;
const CLASS_NAMES = {
  copy: "space-y-3",
  cover: coverImage({ height: "sm", rounded: "2xl", className: "mb-2" }),
  topRow: flexBox({ justify: "between" }),
  title: heading({ level: "2xl" }),
  realm: text({ tone: "muted", size: "sm", leading: "none", className: "mt-0.5" }),
  sectionLinks: "space-y-2 pt-2",
  sectionArrow: iconStyle({ size: "3.5", tone: "primary" }),
  footer: joinClassNames(cardFooter(), exploreStyles.footer()),
} as const;
type PartProps = { readonly part: PartNode };

function PartCover({ part: { heroImage, realmName } }: PartProps) {
  if (!heroImage) return null;
  const coverAlt = imageAltOf(heroImage, `${imageAltPrefix} ${realmName}`);
  return <img src={heroImage} alt={coverAlt} title={coverAlt} loading={LAZY_LOADING} className={CLASS_NAMES.cover} />;
}

const whenAvailable = () => (
  <>
    <GiSparkles className={ICON_SIZES.xs} />
    {liveLabel}
  </>
);
const whenComingSoon = () => (
  <>
    <PiLockSimpleBold className={ICON_SIZES.xs} />
    {soonLabel}
  </>
);

type StatusMarkProps = Pick<CardFrameProps, "isLive">;

/** "Tersedia" with a sparkle for an open part, "Segera" with a lock for the rest. */
const StatusMark = ({ isLive }: StatusMarkProps) =>
  match(isLive).with(true, whenAvailable).with(false, whenComingSoon).exhaustive();

const isLiveForTopicLinks = ({ status: sectionStatus }: SectionNode) => sectionStatus === "live";
const renderTopicLink = (section: SectionNode) => (
  <AppLink key={section.id} href={getSectionUrl(section)} className={exploreStyles.sectionLink()}>
    <span>{section.title}</span>
    <PiArrowRightBold className={CLASS_NAMES.sectionArrow} />
  </AppLink>
);

/** Links to the live topics of an open part's first chapter. */
function FirstChapterLinks({ part: { status, chapters } }: PartProps) {
  const [firstChapter] = chapters;
  if (status !== "live" || !firstChapter) return null;
  const topicLinks = map(filter(firstChapter.sections, isLiveForTopicLinks), renderTopicLink);
  return <div className={CLASS_NAMES.sectionLinks}>{topicLinks}</div>;
}

function OpenPartLink({ part: { status, slug } }: PartProps) {
  if (status !== "live") return null;
  const partUrl = `/${slug}`;
  return (
    <AppLink href={partUrl} className={exploreStyles.openLink()}>
      {openPartLabel}
    </AppLink>
  );
}

type StageRowProps = PartProps & { readonly isLive: boolean };

/** The part's stage number beside whether it is open yet. */
function StageRow({ part: { order }, isLive }: StageRowProps) {
  const stageLine = `${stagePrefix} ${padStart(String(order), 2, "0")}`;
  return (
    <div className={CLASS_NAMES.topRow}>
      <span className={exploreStyles.stage()}>{stageLine}</span>
      <span className={exploreStyles.status({ live: isLive })}>
        <StatusMark isLive={isLive} />
      </span>
    </div>
  );
}

const PartTitle = ({ part: { title, realmName } }: PartProps) => (
  <div>
    <h2 className={CLASS_NAMES.title}>{title}</h2>
    <p className={CLASS_NAMES.realm}>{realmName}</p>
  </div>
);

/** How many chapters and sections the part holds, and the way in. */
function PartFooter({ part }: PartProps) {
  const sizeLine = `${part.chapterCount} ${chapterUnit} · ${part.sectionCount} ${sectionUnit}`;
  return (
    <div className={CLASS_NAMES.footer}>
      <span>{sizeLine}</span>
      <OpenPartLink part={part} />
    </div>
  );
}

type CardFrameProps = PartProps & { readonly isLive: boolean };

/** The card's body: everything above the footer. */
const CardCopy = ({ part, isLive }: CardFrameProps) => (
  <div className={CLASS_NAMES.copy}>
    <PartCover part={part} />
    <StageRow part={part} isLive={isLive} />
    <PartTitle part={part} />
    <p className={text()}>{part.description}</p>
    <FirstChapterLinks part={part} />
  </div>
);

type CardShellProps = React.PropsWithChildren<Pick<CardFrameProps, "isLive">>;

const CardShell = ({ isLive, children }: CardShellProps) => (
  <div className={exploreStyles.card({ live: isLive })}>{children}</div>
);

/** One part of the book: cover, stage, status, title, realm, description and a way in when it is open. */
export function PartOverviewCard({ part }: PartProps) {
  const isLive = part.status === "live";
  return (
    <CardShell isLive={isLive}>
      <CardCopy part={part} isLive={isLive} />
      <PartFooter part={part} />
    </CardShell>
  );
}
