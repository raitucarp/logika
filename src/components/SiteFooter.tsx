import React from "react";
import { NEW_TAB_LINK } from "@/components/ui/attributes";
import { container } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import navigationCopy from "@/data/copy/navigation.json";
import { FooterBrandColumn, FooterPagesColumn, FooterSupportColumn } from "./footer/FooterColumns";
import { FooterTopicIndex } from "./footer/FooterTopicIndex";
import { siteFooter as siteFooterStyles } from "./SiteFooter.styles";

const { footer } = navigationCopy;
const CONTENT_CLASS_NAME = joinClassNames(container(), "mt-10 space-y-10");
const CREDIT_LINK_CLASS_NAME = "underline";

interface CreditLinkProps {
  readonly url: string;
  readonly label: string;
}

const CreditLink = ({ url, label }: CreditLinkProps) => (
  <a href={url} {...NEW_TAB_LINK} className={CREDIT_LINK_CLASS_NAME}>
    {label}
  </a>
);

/** The line crediting OpenLogic, with its repository and licence. */
const AdaptationCredit = () => (
  <p className={siteFooterStyles.credit()}>
    {footer.adaptationPrefix} <CreditLink url={footer.openLogicUrl} label={footer.openLogicLabel} /> (
    <CreditLink url={footer.repoUrl} label={footer.repoLabel} />) {footer.licensePrefix}{" "}
    <CreditLink url={footer.licenseUrl} label={footer.licenseLabel} />.
  </p>
);

interface FrameProps {
  readonly children: React.ReactNode;
}

const FooterFrame = ({ children }: FrameProps) => <footer className={siteFooterStyles.root()}>{children}</footer>;

/** The columns and the credit keep the page container; the topic index above them runs edge to edge. */
const FooterContent = ({ children }: FrameProps) => <div className={CONTENT_CLASS_NAME}>{children}</div>;

const FooterGrid = ({ children }: FrameProps) => <div className={siteFooterStyles.grid()}>{children}</div>;

export function SiteFooter() {
  return (
    <FooterFrame>
      {/* Full width, so each part's band and backdrop run edge to edge; its own content keeps the container. */}
      <FooterTopicIndex />
      <FooterContent>
        <FooterGrid>
          <FooterBrandColumn />
          <FooterPagesColumn />
          <FooterSupportColumn />
        </FooterGrid>
        <AdaptationCredit />
      </FooterContent>
    </FooterFrame>
  );
}
