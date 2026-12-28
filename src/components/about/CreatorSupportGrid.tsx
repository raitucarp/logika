"use client";

import React from "react";
import { PiCodeBold, PiArrowSquareOutBold, PiArrowRightBold } from "react-icons/pi";
import { ICON_SIZES, NEW_TAB_LINK } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { flexBox, heading, surface, text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import { SaweriaQrCard } from "./SaweriaQrCard";
import { creatorSupport as creatorSupportStyles } from "./CreatorSupportGrid.styles";
import { map } from "lodash-es";

const { creator } = aboutCopy;
const { initials, handle, roleBadge, subtitle, paragraphs, links, exploreCta: exploreLabel } = creator;

const CLASS_NAMES = {
  intro: "space-y-4",
  identity: flexBox({ gap: "4" }),
  nameRow: flexBox({ wrap: true }),
  name: heading({ level: "2xl" }),
  subtitle: text({ tone: "muted", size: "sm", leading: "none", className: "mt-0.5" }),
} as const;
const CARD_CLASS_NAME = surface({ ambient: true, padding: "lg", className: creatorSupportStyles.card() });
const STORY_CLASS_NAME = text({ className: "space-y-3 sm:text-base" });
const EXPLORE_CLASS_NAME = creatorSupportStyles.link({ tone: "ghost" });

type CreatorLink = (typeof links)[number];

const creatorLinkOf = ({ href, label, primary: isPrimary }: CreatorLink) => {
  const linkClassName = creatorSupportStyles.link({ tone: isPrimary ? "primary" : "outline" });
  return (
    <a key={href} href={href} {...NEW_TAB_LINK} className={linkClassName}>
      {label} <PiArrowSquareOutBold className={ICON_SIZES.sm} />
    </a>
  );
};

/** Paragraphs are fixed copy that never reorders, so their position is a stable key. */
const paragraphOf = (paragraph: string, paragraphIndex: number) => <p key={paragraphIndex}>{paragraph}</p>;

/** The creator's avatar, name, role and one-line introduction. */
const CreatorIdentity = () => (
  <div className={CLASS_NAMES.identity}>
    <div className={creatorSupportStyles.avatar()}>{initials}</div>
    <div>
      <div className={CLASS_NAMES.nameRow}>
        <h2 className={CLASS_NAMES.name}>{handle}</h2>
        <span className={creatorSupportStyles.roleBadge()}>
          <PiCodeBold className={ICON_SIZES.sm} /> {roleBadge}
        </span>
      </div>
      <p className={CLASS_NAMES.subtitle}>{subtitle}</p>
    </div>
  </div>
);

/** Who the creator is and why the site exists. */
function CreatorIntro() {
  const storyParagraphs = map(paragraphs, paragraphOf);
  return (
    <div className={CLASS_NAMES.intro}>
      <CreatorIdentity />
      <div className={STORY_CLASS_NAME}>{storyParagraphs}</div>
    </div>
  );
}

/** The creator's pages elsewhere, then the way into the site. */
function CreatorLinks() {
  const creatorLinks = map(links, creatorLinkOf);
  return (
    <div className={creatorSupportStyles.links()}>
      {creatorLinks}
      <AppLink href={exploreLabel.href} className={EXPLORE_CLASS_NAME}>
        {exploreLabel.label} <PiArrowRightBold className={ICON_SIZES.sm} />
      </AppLink>
    </div>
  );
}

interface SupportSectionProps {
  readonly children: React.ReactNode;
}

const SupportSection = ({ children }: SupportSectionProps) => (
  <section className={creatorSupportStyles.root()}>{children}</section>
);

interface CreatorCardProps {
  readonly children: React.ReactNode;
}

const CreatorCard = ({ children }: CreatorCardProps) => <div className={CARD_CLASS_NAME}>{children}</div>;

export function CreatorSupportGrid() {
  return (
    <SupportSection>
      <CreatorCard>
        <CreatorIntro />
        <CreatorLinks />
      </CreatorCard>
      <SaweriaQrCard />
    </SupportSection>
  );
}
