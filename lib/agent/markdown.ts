import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { apiDocsMarkdown } from "@/lib/agent/documents";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";
import { workSections } from "@/lib/work";

async function readLlmsTxt(): Promise<string> {
  return readFile(join(process.cwd(), "public/llms.txt"), "utf8");
}

function postsIndexMarkdown(): string {
  const posts = getAllPosts();
  const items = posts
    .map((post) => {
      const description = post.description ? ` — ${post.description}` : "";
      return `- [${post.title}](${SITE_URL}${post.permalink})${description}`;
    })
    .join("\n");

  return `# Posts

Published writing by ${SITE_NAME}.

${items}
`;
}

function workMarkdown(): string {
  const sections = workSections
    .map(({ title, items }) => {
      const lines = items
        .map((item) => {
          const status = item.archived ? " (archived)" : "";
          const description = item.description ? ` — ${item.description}` : "";
          const source =
            item.github && item.github !== item.href
              ? ` Source: ${item.github}`
              : "";
          return `- [${item.label}](${item.href})${status}${description}${source}`;
        })
        .join("\n");
      return `## ${title}\n\n${lines}`;
    })
    .join("\n\n");

  return `# Work

Selected work from ${SITE_NAME}.

${sections}
`;
}

function staticPageMarkdown(path: string): string | null {
  switch (path) {
    case "/about":
      return `# About ${SITE_NAME}

I'm a designer and software engineer who builds at the intersection of design, AI, and human-computer interaction.

AI is extraordinarily powerful, but most AI tools are extraordinarily bad at helping people actually use that power. I focus on closing the gap between what AI can do and what people need it to do.

Contact: ${CONTACT_EMAIL}
`;
    case "/contact":
      return `# Contact

If you're working on applied AI, marketing technology, design engineering, or human-computer interaction, let's talk.

- Email: ${CONTACT_EMAIL}
- X: https://x.com/bridgerto
- LinkedIn: https://linkedin.com/in/brijr
- Schedule: https://cal.com/brijr/30min
`;
    case "/work":
      return workMarkdown();
    case "/work-with-me":
      return `# Work with me

I'm a designer and software engineer. I design and build interfaces, systems, and AI-powered tools for software companies.

I work on projects, retainers, and advisory engagements.

- Email: ${CONTACT_EMAIL}
- Schedule: https://cal.com/brijr/30min
`;
    case "/posts":
      return postsIndexMarkdown();
    case "/developers":
      return apiDocsMarkdown();
    case "/liquid":
      return `# Liquid chat

A chat box made of liquid. Every letter makes a wave, sending tears off a drop, and your voice shakes it.

The box, the send button and the message leaving it are one shape, drawn by a shader. The text on top is normal HTML. It is one file with no libraries, so view source to see how it works.

Open it in a browser: ${SITE_URL}/liquid
`;
    case "/privacy":
      return `# Privacy Policy — ${SITE_NAME}

${SITE_URL} collects as little personal data as possible. No advertising trackers, no cross-site cookies, and no data resale.

## Analytics

${SITE_URL} uses Vercel Analytics for aggregate page view and performance metrics without third-party tracking cookies.

## Newsletter

If you subscribe to the newsletter via the site or \`POST /api/v1/subscribe\`, your email is processed by Loops to send new essays and updates. You can unsubscribe at any time or email ${CONTACT_EMAIL} to request deletion.

## Public APIs & MCP

The public REST APIs, Markdown endpoints, and MCP server require no authentication. Standard hosting logs may be temporarily retained for reliability, rate limiting, and abuse prevention.

## Contact

Privacy questions or deletion requests: ${CONTACT_EMAIL}
`;
    default:
      return null;
  }
}

export async function getPageMarkdown(path: string): Promise<string | null> {
  if (path === "/" || path === "") {
    return readLlmsTxt();
  }

  const staticMarkdown = staticPageMarkdown(path);
  if (staticMarkdown) {
    return staticMarkdown;
  }

  const slug = path.replace(/^\//, "");
  const post = getPostBySlug(slug);
  if (post?.published) {
    if (post.raw) {
      return post.raw;
    }
    return `# ${post.title}

${post.description ?? ""}

Published: ${post.date}

${SITE_URL}${post.permalink}
`;
  }

  return null;
}
