"use client";

import React from "react";
import { PiCodeBold, PiArrowSquareOutBold, PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import { surface, text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import { SaweriaQrCard } from "./SaweriaQrCard";
import { creatorSupport as s } from "./CreatorSupportGrid.styles";

const { creator } = aboutCopy;
const { initials, handle, roleBadge, subtitle, paragraphs, links, exploreCta } = creator;

type CreatorLink = (typeof links)[number];

const creatorLinkOf = ({ href, label, primary: isPrimary }: CreatorLink) => {
  const linkClassName = s.link({ tone: isPrimary ? "primary" : "outline" });
  return (
    <a key={href} href={href} target="_blank" rel="noreferrer" className={linkClassName}>
      {label} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
    </a>
  );
};

/** Paragraphs are fixed copy that never reorders, so their position is a stable key. */
const paragraphOf = (paragraph: string, paragraphIndex: number) => <p key={paragraphIndex}>{paragraph}</p>;

export function CreatorSupportGrid() {
  const cardClassName = surface({ ambient: true, padding: "lg", className: s.card() });
  const storyClassName = text({ className: "space-y-3 sm:text-base" });
  const exploreClassName = s.link({ tone: "ghost" });
  const storyParagraphs = paragraphs.map(paragraphOf);
  const creatorLinks = links.map(creatorLinkOf);

  return (
    <section className={s.root()}>
      <div className={cardClassName}>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className={s.avatar()}>{initials}</div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-bold">{handle}</h2>
                <span className={s.roleBadge()}>
                  <PiCodeBold className="h-3.5 w-3.5" /> {roleBadge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
            </div>
          </div>

          <div className={storyClassName}>{storyParagraphs}</div>
        </div>

        <div className={s.links()}>
          {creatorLinks}
          <AppLink href={exploreCta.href} className={exploreClassName}>
            {exploreCta.label} <PiArrowRightBold className="h-3.5 w-3.5" />
          </AppLink>
        </div>
      </div>

      <SaweriaQrCard />
    </section>
  );
}
