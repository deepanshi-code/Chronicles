import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundGlow from "@/components/BackgroundGlow";
import GalaxyBackground from "@/components/GalaxyBackground";
import GrainOverlay from "@/components/GrainOverlay";
import PageTransition from "@/components/PageTransition";
import SectionRail from "@/components/SectionRail";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://chronicles-puce.vercel.app";
const SITE_TITLE = "Deepanshi Agarwal — Portfolio";
const SITE_DESCRIPTION =
  "AI & ML enthusiast and B.Tech CSE student building full-stack and machine learning projects. Explore my projects, skills, and get in touch.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s — Deepanshi Agarwal",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_TITLE,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Deepanshi Agarwal",
  url: SITE_URL,
  jobTitle: "B.Tech CSE (AI & ML) Student",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Graphic Era Deemed University",
  },
  sameAs: [
    "https://github.com/deepanshi-code",
    "https://www.linkedin.com/in/deepanshi-agarwal-87b306377",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(localStorage.getItem('theme')==='coral'){document.documentElement.setAttribute('data-theme','coral');}}catch(e){}})();",
          }}
        />
        <BackgroundGlow />
        <GalaxyBackground />
        <GrainOverlay />
        <SectionRail />
        <Navbar />
        <main className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
      </body>
    </html>
  );
}
