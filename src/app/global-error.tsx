"use client";

import React from "react";
import "./globals.css";
import { ServerErrorScene } from "@/components/errors/ServerErrorScene";
import errorsCopy from "@/data/copy/errors.json";
import site from "@/data/copy/site.json";

// Replaces the root layout when it fails, so it brings its own document, styles and saved light/dark mode.
const THEME = `(function(){try{var t=JSON.parse(localStorage.getItem('logika-theme-settings-v1')||'{}');var r=document.documentElement;if(t.mode){r.setAttribute('data-mode',t.mode);if(t.mode==='dark')r.classList.add('dark');}if(t.palette)r.setAttribute('data-palette',t.palette);}catch(e){}})();`;

interface GlobalErrorProps {
  readonly error: unknown;
  readonly retry: () => void;
}

const pageTitle = site.titleTemplate.replace("%s", errorsCopy.serverError.metaTitle);
const themeScript = { __html: THEME };

export default function GlobalError({ error, retry }: GlobalErrorProps) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <title>{pageTitle}</title>
        <script dangerouslySetInnerHTML={themeScript} />
      </head>
      <body className="antialiased">
        <div className="flex min-h-screen flex-col justify-center">
          <ServerErrorScene error={error} retry={retry} />
        </div>
      </body>
    </html>
  );
}
