import { Section, Container } from "@/components/ds";
import { AnimatedContent } from "@/components/site/animated-content";
import Link from "next/link";

import type { Metadata } from "next";

import { CONTACT_EMAIL, SITE_NAME, SITE_URL, pageAlternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `Privacy policy for ${SITE_NAME}'s website (${SITE_URL}), newsletter, and public APIs.`,
  alternates: pageAlternates("/privacy"),
};

export default function PrivacyPage() {
  return (
    <Section>
      <Container className="space-y-8">
        <AnimatedContent>
          <div className="text-pretty space-y-6">
            <div className="space-y-2">
              <h2>Privacy Policy</h2>
              <p className="text-muted-foreground">
                This site is designed to collect as little personal data as
                possible. No advertising trackers, no cross-site cookies, and no
                data resale.
              </p>
            </div>

            <div className="space-y-2">
              <h3>Analytics</h3>
              <p className="text-muted-foreground">
                {SITE_URL} uses Vercel Analytics to measure aggregate page views
                and site performance. It does not set third-party tracking
                cookies or build personal advertising profiles.
              </p>
            </div>

            <div className="space-y-2">
              <h3>Newsletter</h3>
              <p className="text-muted-foreground">
                If you subscribe to the newsletter on the homepage, on a post,
                or via the public subscribe API, your email address is sent to
                Loops to deliver new essays and updates. Your address is never
                sold or shared with third parties, and you can unsubscribe at
                any time using the link in any email or by writing to{" "}
                <Link
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="underline underline-offset-2 hover:text-primary"
                >
                  {CONTACT_EMAIL}
                </Link>
                .
              </p>
            </div>

            <div className="space-y-2">
              <h3>Public APIs and MCP Server</h3>
              <p className="text-muted-foreground">
                The REST APIs, Markdown content negotiation, and MCP server at{" "}
                <Link
                  href="/developers"
                  className="underline underline-offset-2 hover:text-primary"
                >
                  {SITE_URL}/developers
                </Link>{" "}
                serve public content with zero authentication required. Standard
                hosting logs (such as IP address, path, and user agent) may be
                temporarily retained by our hosting provider for reliability,
                rate limiting, and abuse prevention.
              </p>
            </div>

            <div className="space-y-2">
              <h3>External Services &amp; Contact</h3>
              <p className="text-muted-foreground">
                Links to external platforms such as GitHub, X, LinkedIn,
                YouTube, and Cal.com are governed by those services&apos; own
                privacy policies. To request deletion of your newsletter
                information or ask a privacy question, email{" "}
                <Link
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="underline underline-offset-2 hover:text-primary"
                >
                  {CONTACT_EMAIL}
                </Link>
                .
              </p>
            </div>
          </div>
        </AnimatedContent>
      </Container>
    </Section>
  );
}
