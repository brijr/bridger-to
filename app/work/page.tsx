import { Github } from "lucide-react";
import { CursorArrow } from "@/components/site/cursor-arrow";
import { Section, Container } from "@/components/ds";
import { AnimatedContent } from "@/components/site/animated-content";
import { Circle } from "lucide-react";

import Link from "next/link";

import type { Metadata } from "next";

import { pageAlternates } from "@/lib/site";
import { workSections, type WorkItem } from "@/lib/work";

export const metadata: Metadata = {
  alternates: pageAlternates("/work"),
};

export default function WorkPage() {
  return (
    <Section>
      <Container className="space-y-8">
        <AnimatedContent>
          {workSections.map((section) => (
            <WorkSection
              key={section.title}
              title={section.title}
              items={section.items}
            />
          ))}
        </AnimatedContent>
      </Container>
    </Section>
  );
}

function WorkSection({ title, items }: { title: string; items: WorkItem[] }) {
  // Highlighted projects span both columns. Pair up the remaining rows.
  const pairedCount = items.filter((item) => !item.highlight).length;
  const singleLast = pairedCount % 2 === 1;

  return (
    <div className="space-y-2">
      <h3 className="text-muted-foreground text-[0.8rem]">{title}</h3>
      <div className="grid gap-0.5 bg-muted dark:bg-muted/50 p-0.5 rounded">
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.href}
              className={`flex items-stretch gap-0.5 ${
                item.highlight || (singleLast && item === items.at(-1))
                  ? "sm:col-span-2"
                  : ""
              }`}
            >
              <Link
                href={item.href}
                target="_blank"
                className="flex items-center gap-1.5 hover:text-primary group bg-background p-2 rounded flex-1 min-w-0"
              >
                <CursorArrow
                  variant="up-right"
                  strokeWidth={1.5}
                  size={20}
                  className="shrink-0"
                />
                <span className="flex items-center gap-1.5 flex-1 min-w-0">
                  {item.label}
                  {item.highlight && (
                    <span className="ml-auto text-sm text-muted-foreground">
                      {item.highlight}
                    </span>
                  )}
                  {item.wip && (
                    <span className="ml-auto mr-0.5 text-xs text-muted-foreground flex items-center gap-1.5">
                      <Circle size={6} /> WIP
                    </span>
                  )}
                  {item.archived && (
                    <span className="ml-auto mr-0.5 text-xs text-muted-foreground">
                      Archived
                    </span>
                  )}
                </span>
              </Link>
              {item.github && (
                <Link
                  href={item.github}
                  target="_blank"
                  className="flex items-center justify-center shrink-0 w-9 text-muted-foreground hover:text-primary group bg-background rounded"
                  aria-label={`${item.label} GitHub`}
                >
                  <Github strokeWidth={1.75} size={16} />
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
