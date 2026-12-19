import React from "react";
import { match } from "ts-pattern";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, coverImage, text } from "@/components/ui/recipes";
import { getSectionUrl, type PartNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { cn } from "@/lib/utils";
import { explore as s } from "./page.styles";

const { imageAltPrefix, stagePrefix, liveLabel, soonLabel, chapterUnit, sectionUnit, openPartCta } = pagesCopy.jelajah;
const CLASS_NAMES = {
  copy: "space-y-3",
  cover: coverImage({ height: "sm", rounded: "2xl", className: "mb-2" }),
  topRow: "flex items-center justify-between gap-2",
  title: "font-display text-2xl font-bold",
  realm: "mt-0.5 text-xs text-ink-muted",
  sectionLinks: "space-y-2 pt-2",
  sectionArrow: "h-3.5 w-3.5 text-primary",
  footer: cn(cardFooter(), s.footer()),
} as const;

type PartProps = { readonly part: PartNode };

function PartCover({ part: { heroImage, realmName } }: PartProps) {
  if (!heroImage) return null;
  const coverAlt = `${imageAltPrefix} ${realmName}`;
  return <img src={heroImage} alt={coverAlt} loading={LAZY_LOADING} className={CLASS_NAMES.cover} />;
}

/** "Tersedia" with a sparkle for an open part, "Segera" with a lock for the rest. */
const StatusMark = ({ isLive }: { readonly isLive: boolean }) =>
  match(isLive)
    .with(true, () => (
      <>
        <Sparkles className={ICON_SIZES.xs} />
        {liveLabel}
      </>
    ))
    .with(false, () => (
      <>
        <Lock className={ICON_SIZES.xs} />
        {soonLabel}
      </>
    ))
    .exhaustive();

/** Links to the live topics of an open part's first chapter. */
function FirstChapterLinks({ part: { status, chapters } }: PartProps) {
  const [firstChapter] = chapters;
  if (status !== "live" || !firstChapter) return null;
  const topicLinks = firstChapter.sections
    .filter(({ status: sectionStatus }) => sectionStatus === "live")
    .map((section) => (
      <AppLink key={section.id} href={getSectionUrl(section)} className={s.sectionLink()}>
        <span>{section.title}</span>
        <ArrowRight className={CLASS_NAMES.sectionArrow} />
      </AppLink>
    ));
  return <div className={CLASS_NAMES.sectionLinks}>{topicLinks}</div>;
}

function OpenPartLink({ part: { status, slug } }: PartProps) {
  if (status !== "live") return null;
  const partUrl = `/${slug}`;
  return (
    <AppLink href={partUrl} className={s.openLink()}>
      {openPartCta}
    </AppLink>
  );
}

/** The part's stage number beside whether it is open yet. */
function StageRow({ part: { order }, isLive }: PartProps & { readonly isLive: boolean }) {
  const stageLine = `${stagePrefix} ${String(order).padStart(2, "0")}`;
  return (
    <div className={CLASS_NAMES.topRow}>
      <span className={s.stage()}>{stageLine}</span>
      <span className={s.status({ live: isLive })}>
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

/** One part of the book: cover, stage, status, title, realm, description and a way in when it is open. */
export function PartOverviewCard({ part }: PartProps) {
  const isLive = part.status === "live";
  return (
    <div className={s.card({ live: isLive })}>
      <div className={CLASS_NAMES.copy}>
        <PartCover part={part} />
        <StageRow part={part} isLive={isLive} />
        <PartTitle part={part} />
        <p className={text()}>{part.description}</p>
        <FirstChapterLinks part={part} />
      </div>
      <PartFooter part={part} />
    </div>
  );
}
