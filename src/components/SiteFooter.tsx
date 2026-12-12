import React from "react";
import { getLiveSections, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";

export function SiteFooter() {
  const liveSections = getLiveSections();
  const { footer } = navCopy;

  return (
    <footer
      className="border-t py-12 mt-16"
      style={{
        borderColor: "var(--border-hairline)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div>
          <div className="font-display text-xl font-bold">{footer.brandName}</div>
          <p className="mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {footer.brandDescription}
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--ink-muted)" }}>
            {footer.quickLinksHeading}
          </div>
          <ul className="space-y-2" style={{ color: "var(--ink-secondary)" }}>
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
              <AppLink href={footer.aboutLink.href} className="hover:underline font-medium" style={{ color: "var(--accent-primary)" }}>
                {footer.aboutLink.label}
              </AppLink>
            </li>
          </ul>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--ink-muted)" }}>
            {footer.sourceHeading}
          </div>
          <p className="text-xs leading-relaxed mb-2.5" style={{ color: "var(--ink-secondary)" }}>
            {footer.creatorPrefix}{" "}
            <AppLink href="/tentang/" className="underline font-semibold" style={{ color: "var(--accent-primary)" }}>
              {footer.creatorHandle}
            </AppLink>{" "}
            {footer.creatorRole}
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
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
