import { BLOG_ARTICLES } from "../data/blogArticles";
import { BLOG_CATEGORIES } from "../data/blogCategories";
import type {
  BlogArticle,
  BlogCategory,
  BlogCategorySlug,
  BlogContentBlock,
  TocItem
} from "../types/blog";

const WORDS_PER_MINUTE = 200;

export function getAllCategories(): BlogCategory[] {
  return BLOG_CATEGORIES;
}

export function getCategoryBySlug(slug: string): BlogCategory | undefined {
  return BLOG_CATEGORIES.find((cat) => cat.slug === slug);
}

export function getAllArticles(articles: BlogArticle[] = BLOG_ARTICLES): BlogArticle[] {
  return [...articles];
}

export function getPublishedArticles(articles: BlogArticle[] = BLOG_ARTICLES): BlogArticle[] {
  return articles
    .filter((article) => article.status === "published")
    .sort((a, b) => {
      const timeA = a.publishedAt ? Date.parse(a.publishedAt) : 0;
      const timeB = b.publishedAt ? Date.parse(b.publishedAt) : 0;
      return timeB - timeA;
    });
}

export function getArticleBySlug(
  slug: string,
  options?: { includeDrafts?: boolean; articles?: BlogArticle[] }
): BlogArticle | undefined {
  const source = options?.articles ?? BLOG_ARTICLES;
  const found = source.find((article) => article.slug === slug);
  if (!found) return undefined;
  if (!options?.includeDrafts && found.status !== "published") {
    return undefined;
  }
  return found;
}

export function getArticleById(
  id: string,
  options?: { includeDrafts?: boolean; articles?: BlogArticle[] }
): BlogArticle | undefined {
  const source = options?.articles ?? BLOG_ARTICLES;
  const found = source.find((article) => article.id === id);
  if (!found) return undefined;
  if (!options?.includeDrafts && found.status !== "published") {
    return undefined;
  }
  return found;
}

export function getArticlesByCategory(
  categorySlug: BlogCategorySlug,
  articles: BlogArticle[] = BLOG_ARTICLES
): BlogArticle[] {
  return getPublishedArticles(articles).filter((article) => article.category === categorySlug);
}

export function getFeaturedArticle(articles: BlogArticle[] = BLOG_ARTICLES): BlogArticle | undefined {
  const published = getPublishedArticles(articles);
  if (published.length === 0) return undefined;
  return published.find((article) => article.featured) ?? published[0];
}

function stripInlineLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");
}

function extractBlockText(block: BlogContentBlock): string {
  switch (block.type) {
    case "h2":
    case "h3":
    case "paragraph":
    case "callout":
      return stripInlineLinks(block.text);
    case "list":
      return block.items.map(stripInlineLinks).join(" ");
  }
}

export function searchPublishedArticles(
  query: string,
  categorySlug?: BlogCategorySlug,
  articles: BlogArticle[] = BLOG_ARTICLES
): BlogArticle[] {
  const base = categorySlug
    ? getArticlesByCategory(categorySlug, articles)
    : getPublishedArticles(articles);

  const normalized = query.trim().toLowerCase();
  if (!normalized) return base;

  const terms = normalized.split(/\s+/).filter(Boolean);

  return base.filter((article) => {
    const searchableText = [
      article.title,
      article.excerpt,
      article.keywords.join(" "),
      ...article.content.map(extractBlockText)
    ]
      .join(" ")
      .toLowerCase();

    return terms.every((term) => searchableText.includes(term));
  });
}

export function getCategoryPillarArticle(
  categorySlug: BlogCategorySlug,
  articles: BlogArticle[] = BLOG_ARTICLES
): BlogArticle | undefined {
  const category = getCategoryBySlug(categorySlug);
  const categoryArticles = getArticlesByCategory(categorySlug, articles);
  if (category?.pillarArticleId) {
    const match = categoryArticles.find((a) => a.id === category.pillarArticleId);
    if (match) return match;
  }
  return categoryArticles.find((a) => a.clusterRole === "pillar");
}

export function getRelatedArticles(
  article: BlogArticle,
  limit = 3,
  articles: BlogArticle[] = BLOG_ARTICLES
): BlogArticle[] {
  const published = getPublishedArticles(articles).filter((item) => item.id !== article.id);
  const byId = new Map(published.map((item) => [item.id, item]));

  const explicitRelated = article.relatedArticleIds
    .map((id) => byId.get(id))
    .filter((item): item is BlogArticle => Boolean(item));

  const seenIds = new Set(explicitRelated.map((item) => item.id));
  const pillar =
    article.pillarArticleId && !seenIds.has(article.pillarArticleId)
      ? byId.get(article.pillarArticleId)
      : undefined;
  if (pillar) seenIds.add(pillar.id);

  const sameCategory = published.filter(
    (item) => item.category === article.category && !seenIds.has(item.id)
  );

  return [...explicitRelated, ...(pillar ? [pillar] : []), ...sameCategory].slice(0, limit);
}

export function getAdjacentArticles(
  article: BlogArticle,
  articles: BlogArticle[] = BLOG_ARTICLES
): { previous: BlogArticle | null; next: BlogArticle | null } {
  const published = getPublishedArticles(articles);
  const index = published.findIndex((item) => item.id === article.id);
  if (index === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: index < published.length - 1 ? published[index + 1] : null,
    next: index > 0 ? published[index - 1] : null
  };
}

export function extractTableOfContents(blocks: BlogContentBlock[]): TocItem[] {
  return blocks
    .filter((block): block is Extract<BlogContentBlock, { type: "h2" | "h3" }> => {
      return block.type === "h2" || block.type === "h3";
    })
    .map((block) => ({
      id: block.id,
      text: block.text,
      level: block.type === "h2" ? 2 : 3
    }));
}

export function estimateReadingTimeMinutes(blocks: BlogContentBlock[]): number {
  const wordCount = blocks
    .map(extractBlockText)
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}

export function formatBlogDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}
