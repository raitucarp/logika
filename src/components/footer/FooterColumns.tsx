import React from "react";
import { NEW_TAB_LINK } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { text } from "@/components/ui/recipes";
import navigationCopy from "@/data/copy/navigation.json";
import { SITE_ROUTES } from "@/data/routes";
import { SupportQr } from "../SupportQr";
import { siteFooter as siteFooterStyles } from "../SiteFooter.styles";

const { footer } = navigationCopy;
const CLASS_NAMES = {
  brandName: "font-display text-xl font-bold",
  description: text({ className: "mt-2" }),
  creator: text({ size: "sm", className: "mt-3" }),
  creatorLink: siteFooterStyles.accentLink({ kind: "inline" }),
  pageLink: "hover:text-primary hover:underline",
  supportColumn: "sm:col-span-2 lg:col-span-1",
  supportText: "space-y-2",
  supportCaption: text({ size: "sm" }),
} as const;

const CreatorLine = () => (
  <p className={CLASS_NAMES.creator}>
    {footer.creatorPrefix} {footer.creatorName} (
    <AppLink href={SITE_ROUTES.about} className={CLASS_NAMES.creatorLink}>
      {footer.creatorHandle}
    </AppLink>
    ) {footer.creatorRole}
  </p>
);

/** What the site is and who made it. */
export const FooterBrandColumn = () => (
  <div>
    <div className={CLASS_NAMES.brandName}>{footer.brandName}</div>
    <p className={CLASS_NAMES.description}>{footer.brandDescription}</p>
    <CreatorLine />
  </div>
);

const pageLinkItemOf = ({ href, label }: (typeof footer.pageLinks)[number]) => (
  <li key={href}>
    <AppLink href={href} className={CLASS_NAMES.pageLink}>
      {label}
    </AppLink>
  </li>
);

/** The site's main pages. */
export function FooterPagesColumn() {
  const pageLinkItems = footer.pageLinks.map(pageLinkItemOf);
  return (
    <div>
      <div className={siteFooterStyles.columnHeading()}>{footer.pagesHeading}</div>
      <ul className={siteFooterStyles.links()}>{pageLinkItems}</ul>
    </div>
  );
}

const SupportText = () => (
  <div className={CLASS_NAMES.supportText}>
    <p className={CLASS_NAMES.supportCaption}>{footer.supportCaption}</p>
    <a href={footer.supportUrl} {...NEW_TAB_LINK} className={siteFooterStyles.accentLink()}>
      {footer.supportLinkLabel}
    </a>
  </div>
);

/** How to support the site, by QR code or link. */
export const FooterSupportColumn = () => (
  <div className={CLASS_NAMES.supportColumn}>
    <div className={siteFooterStyles.columnHeading()}>{footer.supportHeading}</div>
    <div className={siteFooterStyles.support()}>
      <SupportQr />
      <SupportText />
    </div>
  </div>
);
