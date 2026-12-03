const CANONICAL_ORIGIN = "https://lodgehere.vercel.app";

interface RouteSeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
}

const DEFAULT_SEO: RouteSeoConfig = {
  title: "Student Lodges & Campus Accommodation | LodgeHere",
  description:
    "Find verified student lodges near ABSU, UNN, MOUAU, FUTO, IMSU & UNIZIK. Filter by room type and price, and contact landlords directly with zero agent fees.",
  canonicalPath: "/",
  robots: "index, follow"
};

function getSeoForRoute(route: string): RouteSeoConfig {
  if (route === "/") {
    return DEFAULT_SEO;
  }

  if (route === "/app/explore" || route.startsWith("/app/lodges/")) {
    return {
      title: "Explore Campus Lodges Near You | LodgeHere",
      description:
        "Browse verified student lodges around ABSU, UNN, MOUAU, FUTO, IMSU & UNIZIK on an interactive campus map with direct landlord Phone and WhatsApp contact.",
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

function upsertCanonical(href: string): void {
  let link = document.querySelector(`link[rel="canonical"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = href;
}

export function applyRouteSeo(route: string): void {
  if (typeof document === "undefined") return;
  const seo = getSeoForRoute(route);
  const canonicalUrl = `${CANONICAL_ORIGIN}${seo.canonicalPath === "/" ? "/" : seo.canonicalPath}`;

  document.title = seo.title;
  upsertMeta("name", "description", seo.description);
  upsertMeta("name", "robots", seo.robots);
  upsertMeta("property", "og:title", seo.title);
  upsertMeta("property", "og:description", seo.description);
  upsertMeta("property", "og:url", canonicalUrl);
  upsertMeta("name", "twitter:title", seo.title);
  upsertMeta("name", "twitter:description", seo.description);
  upsertCanonical(canonicalUrl);
}
