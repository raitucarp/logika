"use client";

import React from "react";
import { PiCodeBold, PiArrowSquareOutBold, PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import { surface, text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import { SaweriaQrCard } from "./SaweriaQrCard";
import { creatorSupport as s } from "./CreatorSupportGrid.styles";

export function CreatorSupportGrid() {
  const { creator } = aboutCopy;

  return (
    <section className={s.root()}>
      <div className={surface({ ambient: true, padding: "lg", className: s.card() })}>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className={s.avatar()}>{creator.initials}</div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-bold">{creator.handle}</h2>
                <span className={s.roleBadge()}>
                  <PiCodeBold className="h-3.5 w-3.5" /> {creator.roleBadge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">{creator.subtitle}</p>
            </div>
          </div>

          <div className={text({ className: "space-y-3 sm:text-base" })}>
            {creator.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>

        <div className={s.links()}>
          {creator.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className={s.link({ tone: link.primary ? "primary" : "outline" })}
            >
              {link.label} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
          ))}
          <AppLink href={creator.exploreCta.href} className={s.link({ tone: "ghost" })}>
            {creator.exploreCta.label} <PiArrowRightBold className="h-3.5 w-3.5" />
          </AppLink>
        </div>
      </div>

      <SaweriaQrCard />
    </section>
  );
}
