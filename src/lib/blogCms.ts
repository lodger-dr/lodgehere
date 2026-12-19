import { isSupabaseConfigured, supabase } from "./supabase";
import type {
  BlogArticle,
  BlogAuthor,
  BlogCategorySlug,
  BlogContentBlock,
  BlogStatus
} from "../types/blog";

interface BlogPostRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: BlogContentBlock[] | null;
  featured_image: BlogArticle["featuredImage"] | null;
  author: BlogAuthor | null;
  published_at: string | null;
  updated_at: string | null;
  seo_title: string;
  meta_description: string;
  keywords: string[] | null;
  status: BlogStatus;
  featured: boolean;
  related_article_ids: string[] | null;
  created_at?: string;
}

const DEFAULT_FEATURED_IMAGE: BlogArticle["featuredImage"] = {
  src: "/images/landlord-property.svg",
  alt: "Illustration of a Nigerian rental property",
  width: 1200,
  height: 750
};

export function slugifyBlogText(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function markdownToContentBlocks(markdown: string): BlogContentBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: BlogContentBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      const text = trimmed.slice(4).trim();
      blocks.push({
        type: "h3",
        id: slugifyBlogText(text) || `section-${blocks.length + 1}`,
        text
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      const text = trimmed.slice(3).trim();
      blocks.push({
        type: "h2",
        id: slugifyBlogText(text) || `section-${blocks.length + 1}`,
        text
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      const text = trimmed.slice(2).trim();
      blocks.push({
        type: "h2",
        id: slugifyBlogText(text) || `section-${blocks.length + 1}`,
        text
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith("> ")) {
      const calloutLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        calloutLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({
        type: "callout",
        text: calloutLines.join(" ")
      });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, "").trim());
        i += 1;
      }
      blocks.push({
        type: "list",
        ordered: false,
        items
      });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, "").trim());
        i += 1;
      }
      blocks.push({
        type: "list",
        ordered: true,
        items
      });
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("> ") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }

    if (paragraphLines.length > 0) {
      blocks.push({
        type: "paragraph",
        text: paragraphLines.join(" ")
      });
    }
  }

  return blocks;
}

export function contentBlocksToMarkdown(blocks: BlogContentBlock[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "h2":
          return `## ${block.text}`;
        case "h3":
          return `### ${block.text}`;
        case "paragraph":
          return block.text;
        case "list":
          return block.items
            .map((item, idx) => (block.ordered ? `${idx + 1}. ${item}` : `- ${item}`))
            .join("\n");
        case "callout":
          return `> ${block.text}`;
      }
    })
    .join("\n\n");
}

function rowToArticle(row: BlogPostRow): BlogArticle {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: (row.category || "landlord-guides") as BlogCategorySlug,
    excerpt: row.excerpt || "",
    content: Array.isArray(row.content) ? row.content : [],
    featuredImage: row.featured_image?.src ? row.featured_image : DEFAULT_FEATURED_IMAGE,
    author: row.author ?? null,
    publishedAt: row.published_at ?? null,
    updatedAt: row.updated_at ?? null,
    seoTitle: row.seo_title || row.title,
    metaDescription: row.meta_description || row.excerpt || "",
    keywords: Array.isArray(row.keywords) ? row.keywords : [],
    status: row.status === "published" ? "published" : "draft",
    featured: Boolean(row.featured),
    relatedArticleIds: Array.isArray(row.related_article_ids) ? row.related_article_ids : []
  };
}

function articleToRow(article: BlogArticle): Omit<BlogPostRow, "created_at"> {
  const nowIso = new Date().toISOString();
  return {
    id: article.id,
    title: article.title.trim(),
    slug: article.slug.trim(),
    category: article.category || "landlord-guides",
    excerpt: article.excerpt.trim(),
    content: article.content,
    featured_image: article.featuredImage,
    author: article.author,
    published_at:
      article.status === "published" ? article.publishedAt || nowIso : article.publishedAt,
    updated_at: nowIso,
    seo_title: (article.seoTitle || article.title).trim(),
    meta_description: (article.metaDescription || article.excerpt).trim(),
    keywords: article.keywords,
    status: article.status,
    featured: Boolean(article.featured),
    related_article_ids: article.relatedArticleIds
  };
}

export async function fetchPublishedCmsArticles(): Promise<BlogArticle[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await (supabase as any)
    .from("blog_posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error || !Array.isArray(data)) {
    return [];
  }

  return data.map(rowToArticle);
}

export async function fetchAllCmsArticles(): Promise<BlogArticle[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await (supabase as any)
    .from("blog_posts")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message || "Failed to load CMS articles");
  }

  return Array.isArray(data) ? data.map(rowToArticle) : [];
}

export async function saveCmsArticle(article: BlogArticle): Promise<BlogArticle> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured in this environment.");
  }

  const row = articleToRow(article);
  const { data, error } = await (supabase as any)
    .from("blog_posts")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message || "Failed to save blog article");
  }

  return rowToArticle(data as BlogPostRow);
}

export async function deleteCmsArticle(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured in this environment.");
  }

  const { error } = await (supabase as any)
    .from("blog_posts")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message || "Failed to delete blog article");
  }
}

export function mergeBlogArticles(
  staticArticles: BlogArticle[],
  cmsArticles: BlogArticle[]
): BlogArticle[] {
  const byId = new Map<string, BlogArticle>();
  const bySlug = new Map<string, string>();

  for (const article of staticArticles) {
    byId.set(article.id, article);
    bySlug.set(article.slug, article.id);
  }

  for (const cmsArticle of cmsArticles) {
    const existingIdForSlug = bySlug.get(cmsArticle.slug);
    if (existingIdForSlug && existingIdForSlug !== cmsArticle.id) {
      byId.delete(existingIdForSlug);
    }
    byId.set(cmsArticle.id, cmsArticle);
    bySlug.set(cmsArticle.slug, cmsArticle.id);
  }

  return Array.from(byId.values());
}
