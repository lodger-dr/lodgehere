export type BlogCategorySlug =
  | "landlord-guides"
  | "student-accommodation"
  | "property-investment"
  | "property-management"
  | "location-guides";

export type BlogStatus = "draft" | "published";

export interface BlogCategory {
  slug: BlogCategorySlug;
  name: string;
  description: string;
  seoTitle: string;
  metaDescription: string;
  pillarArticleId?: string;
  relatedCategories?: BlogCategorySlug[];
}

export interface BlogAuthor {
  name: string;
  role?: string;
}

export type BlogContentBlock =
  | {
      type: "h2";
      id: string;
      text: string;
    }
  | {
      type: "h3";
      id: string;
      text: string;
    }
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "list";
      ordered?: boolean;
      items: string[];
    }
  | {
      type: "callout";
      text: string;
      linkText?: string;
      linkHref?: string;
    };

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  category: BlogCategorySlug;
  excerpt: string;
  content: BlogContentBlock[];
  featuredImage: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  author: BlogAuthor | null;
  publishedAt: string | null;
  updatedAt: string | null;
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  status: BlogStatus;
  featured?: boolean;
  clusterRole?: "pillar" | "cluster";
  pillarArticleId?: string;
  relatedArticleIds: string[];
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}
