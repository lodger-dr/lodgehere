import type { BlogCategory } from "../types/blog";

export const BLOG_CATEGORIES: BlogCategory[] = [
  {
    slug: "landlord-guides",
    name: "Landlord Guides",
    description:
      "Practical guides to help landlords and property agents market rental properties, attract reliable tenants, and manage student accommodation in Nigeria.",
    seoTitle: "Landlord Guides | LodgeHere Blog",
    metaDescription:
      "Practical guides for Nigerian landlords and property agents on finding tenants, advertising rental properties, and reducing vacancy periods.",
    pillarArticleId: "article-01-how-to-find-tenants-nigeria",
    relatedCategories: ["property-management", "student-accommodation", "property-investment"]
  },
  {
    slug: "property-management",
    name: "Property Management",
    description:
      "Best practices for maintaining rental buildings, handling tenant enquiries, setting clear tenancy terms, and keeping lodges inspection-ready.",
    seoTitle: "Property Management Tips | LodgeHere Blog",
    metaDescription:
      "Learn practical property management strategies for Nigerian landlords, from maintenance planning to tenant verification and tenancy agreements.",
    pillarArticleId: "article-07-reduce-vacancy-rates",
    relatedCategories: ["landlord-guides", "property-investment", "location-guides"]
  },
  {
    slug: "student-accommodation",
    name: "Student Accommodation",
    description:
      "Tips, checklists, and insights for university and polytechnic students searching for safe, well-located campus lodges in Nigeria.",
    seoTitle: "Student Accommodation Guides | LodgeHere Blog",
    metaDescription:
      "Helpful guides for Nigerian students on choosing campus lodges, budgeting for rent, inspecting apartments, and avoiding common rental pitfalls.",
    relatedCategories: ["location-guides", "landlord-guides"]
  },
  {
    slug: "property-investment",
    name: "Property Investment",
    description:
      "Insights on student housing demand, rental property development, and long-term accommodation opportunities around Nigerian campuses.",
    seoTitle: "Property Investment Insights | LodgeHere Blog",
    metaDescription:
      "Explore property investment guides focused on student housing demand and rental accommodation around Nigerian universities.",
    relatedCategories: ["landlord-guides", "property-management", "location-guides"]
  },
  {
    slug: "location-guides",
    name: "Location Guides",
    description:
      "Neighbourhood and campus area guides covering student living environments around universities across Nigeria.",
    seoTitle: "Campus Location Guides | LodgeHere Blog",
    metaDescription:
      "Discover neighbourhood and campus location guides for student accommodation across major Nigerian university towns.",
    relatedCategories: ["student-accommodation", "property-investment"]
  }
];
