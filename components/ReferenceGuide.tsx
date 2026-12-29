import Link from "next/link";
import type { ReactNode } from "react";
import { guides, type Guide } from "@/lib/guides";
import { Directory, PageContext, textLink } from "./PageContext";

export function ReferenceGuide({ guide, children }: { guide: Guide; children: ReactNode }) {
  const info = guides[guide];
  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-amber-50">
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-5 py-6 text-slate-700 sm:px-8 sm:py-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
        <article className="max-w-prose space-y-6 [&_script+nav]:mt-0 leading-relaxed [&_h2]:mb-1 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:leading-snug [&_h2]:text-foreground [&_section]:scroll-mt-5">
          <PageContext {...info} />
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-[#102b40] sm:text-4xl">
            {info.label}
          </h1>
          {children}
          <p className="border-t pt-5 text-sm">
            <Link prefetch={false} href="/" className={textLink}>
              Open the Tahoe map
            </Link>{" "}
            or call Caltrans at{" "}
            <a href="tel:+18004277623" className={textLink}>
              800-427-7623
            </a>{" "}
            for current conditions.
          </p>
        </article>
        <Directory current={info.path} />
      </div>
    </main>
  );
}
