import { getArticleBySlug, getCategoryBySlug } from "./blog";

const CANONICAL_ORIGIN = "https://lodgehere.com.ng";
const DEFAULT_OG_IMAGE = `${CANONICAL_ORIGIN}/og-image.png`;

interface RouteSeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
  ogType?: "website" | "article";
  ogImage?: string;
  articleMeta?: {
    publishedTime?: string | null;
    modifiedTime?: string | null;
    section?: string;
  };
  structuredData?: Record<string, unknown>;
}

const DEFAULT_SEO: RouteSeoConfig = {
  title: "Student Accommodation in Nigeria | LodgeHere",
  description:
    "Find student hostels, lodges and apartments around universities across Nigeria. Discover available accommodation near your school with LodgeHere.",
  canonicalPath: "/",
  robots: "index, follow",
  ogType: "website",
  ogImage: DEFAULT_OG_IMAGE
};

function buildBlogHomeSeo(): RouteSeoConfig {
  const url = `${CANONICAL_ORIGIN}/blog`;
  return {
    title: "Accommodation Insights, Tips & Guides | LodgeHere Blog",
    description:
      "Read practical guides on student accommodation, property management, finding tenants, and renting around universities in Nigeria.",
    canonicalPath: "/blog",
    robots: "index, follow",
    ogType: "website",
    ogImage: DEFAULT_OG_IMAGE,
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Blog",
          "@id": `${url}#blog`,
          url,
          name: "LodgeHere Blog",
          description:
            "Accommodation insights, tips, and guides on student housing, property management, and renting in Nigeria.",
          publisher: {
            "@type": "Organization",
            name: "LodgeHere",
            url: `${CANONICAL_ORIGIN}/`,
            logo: {
              "@type": "ImageObject",
              url: `${CANONICAL_ORIGIN}/icon-512.png`
            }
          }
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${CANONICAL_ORIGIN}/`
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Blog",
              item: url
            }
          ]
        }
      ]
    }
  };
}

function buildBlogCategorySeo(categorySlug: string): RouteSeoConfig {
  const category = getCategoryBySlug(categorySlug);
  if (!category) {
    return {
      title: "Category Not Found | LodgeHere Blog",
      description: "The requested blog category could not be found.",
      canonicalPath: `/blog/category/${categorySlug}`,
      robots: "noindex, nofollow",
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE
    };
  }

  const url = `${CANONICAL_ORIGIN}/blog/category/${category.slug}`;
  return {
    title: category.seoTitle,
    description: category.metaDescription,
    canonicalPath: `/blog/category/${category.slug}`,
    robots: "index, follow",
    ogType: "website",
    ogImage: DEFAULT_OG_IMAGE,
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${url}#collection`,
          url,
          name: category.name,
          description: category.metaDescription,
          isPartOf: {
            "@type": "Blog",
            "@id": `${CANONICAL_ORIGIN}/blog#blog`,
            url: `${CANONICAL_ORIGIN}/blog`,
            name: "LodgeHere Blog"
          }
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${CANONICAL_ORIGIN}/`
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Blog",
              item: `${CANONICAL_ORIGIN}/blog`
            },
            {
              "@type": "ListItem",
              position: 3,
              name: category.name,
              item: url
            }
          ]
        }
      ]
    }
  };
}

function buildBlogArticleSeo(slug: string): RouteSeoConfig {
  const article = getArticleBySlug(slug, { includeDrafts: false });
  if (!article) {
    return {
      title: "Article Not Found | LodgeHere Blog",
      description: "The requested article is unavailable or not yet published.",
      canonicalPath: `/blog/${slug}`,
      robots: "noindex, nofollow",
      ogType: "website",
      ogImage: DEFAULT_OG_IMAGE
    };
  }

  const category = getCategoryBySlug(article.category);
  const url = `${CANONICAL_ORIGIN}/blog/${article.slug}`;
  const imageUrl = article.featuredImage.src.startsWith("http")
    ? article.featuredImage.src
    : `${CANONICAL_ORIGIN}${article.featuredImage.src}`;

  const blogPosting: Record<string, unknown> = {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url
    },
    headline: article.title,
    description: article.metaDescription,
    image: [imageUrl],
    url,
    keywords: article.keywords.join(", "),
    articleSection: category?.name ?? article.category,
    publisher: {
      "@type": "Organization",
      name: "LodgeHere",
      url: `${CANONICAL_ORIGIN}/`,
      logo: {
        "@type": "ImageObject",
        url: `${CANONICAL_ORIGIN}/icon-512.png`
      }
    }
  };

  if (article.author?.name) {
    blogPosting.author = {
      "@type": "Person",
      name: article.author.name
    };
  } else {
    blogPosting.author = {
      "@type": "Organization",
      name: "LodgeHere"
    };
  }

  if (article.publishedAt) {
    blogPosting.datePublished = article.publishedAt;
  }
  if (article.updatedAt || article.publishedAt) {
    blogPosting.dateModified = article.updatedAt ?? article.publishedAt;
  }

  return {
    title: article.seoTitle,
    description: article.metaDescription,
    canonicalPath: `/blog/${article.slug}`,
    robots: "index, follow",
    ogType: "article",
    ogImage: imageUrl,
    articleMeta: {
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt ?? article.publishedAt,
      section: category?.name ?? article.category
    },
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        blogPosting,
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${CANONICAL_ORIGIN}/`
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Blog",
              item: `${CANONICAL_ORIGIN}/blog`
            },
            ...(category
              ? [
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: category.name,
                    item: `${CANONICAL_ORIGIN}/blog/category/${category.slug}`
                  },
                  {
                    "@type": "ListItem",
                    position: 4,
                    name: article.title,
                    item: url
                  }
                ]
              : [
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: article.title,
                    item: url
                  }
                ])
          ]
        }
      ]
    }
  };
}

export function getSeoForRoute(route: string): RouteSeoConfig {
  if (route === "/") {
    return DEFAULT_SEO;
  }

  if (route === "/blog") {
    return buildBlogHomeSeo();
  }

  const categoryMatch = route.match(/^\/blog\/category\/([^/]+)$/);
  if (categoryMatch) {
    return buildBlogCategorySeo(decodeURIComponent(categoryMatch[1]));
  }

  const articleMatch = route.match(/^\/blog\/([^/]+)$/);
  if (articleMatch) {
    return buildBlogArticleSeo(decodeURIComponent(articleMatch[1]));
  }

  if (route === "/app/explore" || route.startsWith("/app/lodges/")) {
    return {
      title: "Explore Student Accommodation Near Universities in Nigeria | LodgeHere",
      description:
        "Find student hostels, lodges and apartments around universities across Nigeria. Filter by room type and price, and connect with landlords and property agents.",
      canonicalPath: route,
      robots: "index, follow"
    };
  }

  if (route === "/privacy") {
    return {
      title: "Privacy Policy | LodgeHere",
      description: "Read how LodgeHere collects, uses, and protects your personal information.",
      canonicalPath: "/privacy",
      robots: "index, follow"
    };
  }

  if (route === "/terms") {
    return {
      title: "Terms of Service | LodgeHere",
      description: "Review the terms governing your use of the LodgeHere student accommodation platform.",
      canonicalPath: "/terms",
      robots: "index, follow"
    };
  }

  if (route === "/cookies") {
    return {
      title: "Cookie Policy | LodgeHere",
      description: "Learn how LodgeHere uses cookies and local storage for essential functionality and analytics.",
      canonicalPath: "/cookies",
      robots: "index, follow"
    };
  }

  if (route === "/data-deletion") {
    return {
      title: "Data Deletion Request | LodgeHere",
      description: "Request deletion of your LodgeHere account and associated personal data.",
      canonicalPath: "/data-deletion",
      robots: "index, follow"
    };
  }

  // Protected, auth, onboarding, or internal routes should not be indexed
  return {
    title: "LodgeHere | Student Accommodation Discovery",
    description: DEFAULT_SEO.description,
    canonicalPath: route,
    robots: "noindex, nofollow"
  };
}

function upsertMeta(attr: "name" | "property", key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function removeMeta(attr: "name" | "property", key: string): void {
  const el = document.querySelector(`meta[${attr}="${key}"]`);
  if (el) el.remove();
}

function upsertCanonical(href: string): void {
  let link = document.querySelector(`link[rel="canonical"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = href;
}

function upsertRouteStructuredData(data?: Record<string, unknown>): void {
  const existing = document.querySelector('script[data-seo="route"]');
  if (!data) {
    if (existing) existing.remove();
    return;
  }

  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo", "route");
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function applyRouteSeo(route: string): void {
  if (typeof document === "undefined") return;
  const seo = getSeoForRoute(route);
  const canonicalUrl = `${CANONICAL_ORIGIN}${seo.canonicalPath === "/" ? "/" : seo.canonicalPath}`;
  const ogImage = seo.ogImage ?? DEFAULT_OG_IMAGE;

  document.title = seo.title;
  upsertMeta("name", "description", seo.description);
  upsertMeta("name", "robots", seo.robots);
  upsertMeta("property", "og:type", seo.ogType ?? "website");
  upsertMeta("property", "og:title", seo.title);
  upsertMeta("property", "og:description", seo.description);
  upsertMeta("property", "og:url", canonicalUrl);
  upsertMeta("property", "og:image", ogImage);
  upsertMeta("name", "twitter:title", seo.title);
  upsertMeta("name", "twitter:description", seo.description);
  upsertMeta("name", "twitter:image", ogImage);

  if (seo.articleMeta?.publishedTime) {
    upsertMeta("property", "article:published_time", seo.articleMeta.publishedTime);
  } else {
    removeMeta("property", "article:published_time");
  }

  if (seo.articleMeta?.modifiedTime) {
    upsertMeta("property", "article:modified_time", seo.articleMeta.modifiedTime);
  } else {
    removeMeta("property", "article:modified_time");
  }

  if (seo.articleMeta?.section) {
    upsertMeta("property", "article:section", seo.articleMeta.section);
  } else {
    removeMeta("property", "article:section");
  }

  upsertCanonical(canonicalUrl);
  upsertRouteStructuredData(seo.structuredData);
}
