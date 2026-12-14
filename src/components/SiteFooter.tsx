import React from "react";
import { AppLink } from "@/components/ui/primitives";
import { container, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import navCopy from "@/data/copy/navigation.json";
import { FooterTopicIndex } from "./footer/FooterTopicIndex";
import { SupportQr } from "./SupportQr";
import { siteFooter as s } from "./SiteFooter.styles";

export function SiteFooter() {
  const { footer } = navCopy;

  return (
    <footer className={s.root()}>
      {/* Full width, so each part's band and backdrop run edge to edge; its own content keeps the container. */}
      <FooterTopicIndex />
      <div className={cn(container(), "mt-10 space-y-10")}>
        <div className={s.grid()}>
          <div>
            <div className="font-display text-xl font-bold">{footer.brandName}</div>
            <p className={text({ className: "mt-2" })}>{footer.brandDescription}</p>
            <p className={text({ size: "sm", className: "mt-3" })}>
              {footer.creatorPrefix} {footer.creatorName} (
              <AppLink href="/tentang/" className={s.accentLink({ kind: "inline" })}>
                {footer.creatorHandle}
              </AppLink>
              ) {footer.creatorRole}
            </p>
          </div>

          <div>
            <div className={s.columnHeading()}>{footer.pagesHeading}</div>
            <ul className={s.links()}>
              {footer.pageLinks.map((item) => (
                <li key={item.href}>
                  <AppLink href={item.href} className="hover:text-primary hover:underline">
                    {item.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <div className={s.columnHeading()}>{footer.supportHeading}</div>
            <div className={s.support()}>
              <SupportQr />
              <div className="space-y-2">
                <p className={text({ size: "sm" })}>{footer.supportCaption}</p>
                <a href={footer.supportUrl} target="_blank" rel="noreferrer" className={s.accentLink()}>
                  {footer.supportLinkLabel}
                </a>
              </div>
            </div>
          </div>
        </div>

        <p className={s.credit()}>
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
    </footer>
  );
}
