import React from "react";
import { match } from "ts-pattern";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, coverImage, text } from "@/components/ui/recipes";
import { getSectionUrl, type PartNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { cn } from "@/lib/utils";
import { explore as s } from "./page.styles";

const { imageAltPrefix, stagePrefix, liveLabel, soonLabel, chapterUnit, sectionUnit, openPartCta } = pagesCopy.jelajah;
const COVER_CLASS_NAME = coverImage({ height: "sm", rounded: "2xl", className: "mb-2" });
const FOOTER_CLASS_NAME = cn(cardFooter(), s.footer());

type PartProps = { readonly part: PartNode };

function PartCover({ part: { heroImage, realmName } }: PartProps) {
  if (!heroImage) return null;
  const coverAlt = `${imageAltPrefix} ${realmName}`;
  return <img src={heroImage} alt={coverAlt} loading="lazy" className={COVER_CLASS_NAME} />;
}

/** "Tersedia" with a sparkle for an open part, "Segera" with a lock for the rest. */
const StatusMark = ({ isLive }: { readonly isLive: boolean }) =>
  match(isLive)
    .with(true, () => (
      <>
        <Sparkles className="h-3 w-3" />
        {liveLabel}
      </>
    ))
    .with(false, () => (
      <>
        <Lock className="h-3 w-3" />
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
        <ArrowRight className="h-3.5 w-3.5 text-primary" />
      </AppLink>
    ));
  return <div className="space-y-2 pt-2">{topicLinks}</div>;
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

/** One part of the book: cover, stage, status, title, realm, description and a way in when it is open. */
export function PartOverviewCard({ part }: PartProps) {
  const { status, order, title, realmName, description, chapterCount, sectionCount } = part;
  const isLive = status === "live";
  const stageLine = `${stagePrefix} ${String(order).padStart(2, "0")}`;
  const sizeLine = `${chapterCount} ${chapterUnit} · ${sectionCount} ${sectionUnit}`;
  return (
    <div className={s.card({ live: isLive })}>
      <div className="space-y-3">
        <PartCover part={part} />
        <div className="flex items-center justify-between gap-2">
          <span className={s.stage()}>{stageLine}</span>
          <span className={s.status({ live: isLive })}>
            <StatusMark isLive={isLive} />
          </span>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          <p className="mt-0.5 text-xs text-ink-muted">{realmName}</p>
        </div>

        <p className={text()}>{description}</p>

        <FirstChapterLinks part={part} />
      </div>

      <div className={FOOTER_CLASS_NAME}>
        <span>{sizeLine}</span>
        <OpenPartLink part={part} />
      </div>
    </div>
  );
}
