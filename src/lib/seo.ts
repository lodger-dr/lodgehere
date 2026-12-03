const CANONICAL_ORIGIN = "https://lodgehere.vercel.app";

interface RouteSeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
}

const DEFAULT_SEO: RouteSeoConfig = {
  title: "LodgeHere | Student Accommodation Discovery Around Campus",
  description:
    "Discover verified student lodges near ABSU, UNN, MOUAU, FUTO, IMSU, and UNIZIK. Browse by room type, price, and distance from campus, and contact landlords directly with zero agent fees.",
  canonicalPath: "/",
  robots: "index, follow"
};

function getSeoForRoute(route: string): RouteSeoConfig {
  if (route === "/") {
    return DEFAULT_SEO;
  }

  if (route === "/app/explore" || route.startsWith("/app/lodges/")) {
    return {
      title: "Explore Campus Lodges | LodgeHere",
      description:
        "Browse available student lodges around ABSU, UNN, MOUAU, FUTO, IMSU, and UNIZIK on an interactive campus map with direct landlord Phone and WhatsApp contact.",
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

  // Protected, onboarding, or internal routes should not be indexed
  return {
    title: "LodgeHere | Student Accommodation Discovery",
    description: DEFAULT_SEO.description,
    canonicalPath: route,
    robots: "noindex, nofollow"
  };
}

function upsertMeta(name: string, content: string): void {
  let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.name = name;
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
  document.title = seo.title;
  upsertMeta("description", seo.description);
  upsertMeta("robots", seo.robots);
  upsertCanonical(`${CANONICAL_ORIGIN}${seo.canonicalPath === "/" ? "/" : seo.canonicalPath}`);
}
