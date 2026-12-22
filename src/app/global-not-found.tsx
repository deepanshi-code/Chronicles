import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Page not found — Deepanshi Agarwal",
  description: "The page you are looking for does not exist.",
};

export default function GlobalNotFound() {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col items-center justify-center bg-background px-6 text-foreground">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(localStorage.getItem('theme')==='coral'){document.documentElement.setAttribute('data-theme','coral');}}catch(e){}})();",
          }}
        />
        <div className="flex max-w-md flex-col items-center gap-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-surface-border px-3 py-1 font-mono text-xs text-muted">
            404
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            This page doesn&apos;t exist.
          </h1>
          <p className="text-sm text-muted">
            The link might be broken, or the page moved. Head back to the
            homepage to keep exploring.
          </p>
          <Link
            href="/"
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--accent)_45%,transparent)] transition-transform hover:scale-105"
          >
            Back to Home
          </Link>
        </div>
      </body>
    </html>
  );
}
