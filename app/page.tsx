import { CursorArrow } from "@/components/site/cursor-arrow";
import { Section, Container } from "@/components/ds";
import { AnimatedContent } from "@/components/site/animated-content";
import { FeatImage } from "@/components/site/feat-image";
import { EmailForm } from "@/components/email-form";

import Salt from "@/public/salt.webp";
import Link from "next/link";

import type { Metadata } from "next";

import {
  SITE_BIO,
  SITE_NAME,
  SITE_URL,
  SOCIAL_PROFILES,
  jsonLdString,
  pageAlternates,
} from "@/lib/site";

export const metadata: Metadata = {
  alternates: pageAlternates("/"),
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_BIO,
  jobTitle: "Designer and software engineer",
  knowsAbout: [
    "Applied AI",
    "Design",
    "Software Engineering",
    "Human-Computer Interaction",
  ],
  sameAs: SOCIAL_PROFILES,
};

const internalLinks = [
  { href: "/work", label: "Work" },
  { href: "/posts", label: "Posts" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const externalLinks = [
  { href: "https://x.com/bridgertower", label: "X" },
  { href: "https://github.com/brijr", label: "GitHub" },
  { href: "https://youtube.com/@bridgertower", label: "YouTube" },
  { href: "https://linkedin.com/in/brijr", label: "LinkedIn" },
];

export default function HomePage() {
  return (
    <Section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(personJsonLd) }}
      />
      <Container className="space-y-8">
        <AnimatedContent>
          <Info />
          <Links />
          <FeatImage
            src={Salt}
            alt="A photo I took at the Salt Flats in Utah"
          />
          <EmailForm label="Subscribe to my newsletter" />
          <MetaLinks />
        </AnimatedContent>
      </Container>
    </Section>
  );
}

const Info = () => {
  return (
    <div className="text-pretty space-y-3">
      <h2>
        Designer and software engineer focused on how design shapes product, AI,
        marketing, and human-computer interaction. I bring a background in
        marketing and branding to building thoughtful software that solves real
        problems and helps products grow.
      </h2>
    </div>
  );
};

const Links = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5 bg-muted dark:bg-muted/50 p-0.5 rounded">
      <div className="grid gap-0.5">
        {internalLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-1.5 hover:text-primary group bg-background p-2 rounded"
          >
            <CursorArrow
              variant="up-right"
              strokeWidth={1.5}
              size={20}
              className="sm:hidden"
            />
            <CursorArrow
              variant="down-right"
              strokeWidth={1.5}
              size={20}
              className="hidden sm:block"
            />
            {link.label}
          </Link>
        ))}
      </div>
      <div className="grid gap-0.5">
        {externalLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            target="_blank"
            rel="me noopener"
            className="flex items-center gap-1.5 hover:text-primary group bg-background p-2 rounded"
          >
            <CursorArrow
              variant="up-right"
              strokeWidth={1.5}
              size={20}
            />
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
};

const metaLinks = [
  { href: "/developers", label: "Developers" },
  { href: "/docs/api", label: "API Docs" },
  { href: "/privacy", label: "Privacy" },
  { href: "/rss.xml", label: "RSS" },
];

const MetaLinks = () => {
  return (
    <nav
      aria-label="Developer and site links"
      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground pb-12 sm:pb-4"
    >
      {metaLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="hover:text-primary transition-colors"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
};
