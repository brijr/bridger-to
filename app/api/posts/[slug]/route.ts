import {
  apiJsonResponse,
  notFoundResponse,
  optionsResponse,
} from "@/lib/agent/http";
import { getPostBySlug } from "@/lib/posts";
import { abs, paths } from "@/lib/site";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const post = getPostBySlug(slug);

  if (!post?.published) {
    return notFoundResponse(
      `Post "${slug}" was not found.`,
      `${paths.postsApiV1}/${slug}`,
    );
  }

  const markdown =
    "raw" in post && typeof post.raw === "string" ? post.raw : null;

  return apiJsonResponse({
    slug: post.slug,
    title: post.title,
    description: post.description ?? "",
    date: post.date,
    tags: post.tags ?? [],
    url: abs(post.permalink),
    markdown,
  });
}

export function OPTIONS() {
  return optionsResponse();
}
