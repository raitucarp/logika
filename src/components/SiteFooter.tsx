import React from "react";
import { getLiveSections, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import { container, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import navCopy from "@/data/copy/navigation.json";
import { siteFooter as s } from "./SiteFooter.styles";

export function SiteFooter() {
  const liveSections = getLiveSections();
  const { footer } = navCopy;

  return (
    <footer className={s.root()}>
      <div className={cn(container(), s.grid())}>
        <div>
          <div className="font-display text-xl font-bold">{footer.brandName}</div>
          <p className={text({ className: "mt-2" })}>
            {footer.brandDescription}
          </p>
        </div>

        <div>
          <div className={s.columnHeading()}>
            {footer.quickLinksHeading}
          </div>
          <ul className={s.links()}>
            {footer.quickLinksStatic.map((item) => (
              <li key={item.href}>
                <AppLink href={item.href} className="hover:underline">
                  {item.label}
                </AppLink>
              </li>
            ))}
            {liveSections.map((sec) => (
              <li key={sec.id}>
                <AppLink href={getSectionUrl(sec)} className="hover:underline">
                  {sec.title}
                </AppLink>
              </li>
            ))}
            <li>
              <AppLink href={footer.aboutLink.href} className={s.accentLink()}>
                {footer.aboutLink.label}
              </AppLink>
            </li>
          </ul>
        </div>

        <div>
          <div className={s.columnHeading()}>
            {footer.sourceHeading}
          </div>
          <p className={text({ size: "sm", className: "mb-2.5" })}>
            {footer.creatorPrefix}{" "}
            <AppLink href="/tentang/" className={s.accentLink({ kind: "inline" })}>
              {footer.creatorHandle}
            </AppLink>{" "}
            {footer.creatorRole}
          </p>
          <p className={text({ tone: "muted", size: "sm" })}>
            {footer.adaptationPrefix}{" "}
            <a href={footer.openLogicUrl} target="_blank" rel="noreferrer" className="underline">
              {footer.openLogicLabel}
            </a>{" "}
            (
            <a href={footer.repoUrl} target="_blank" rel="noreferrer" className="underline">
              {footer.repoLabel}
            </a>
            ) {footer.licensePrefix}{" "}
            <a href={footer.licenseUrl} target="_blank" rel="noreferrer" className="underline">
              {footer.licenseLabel}
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
