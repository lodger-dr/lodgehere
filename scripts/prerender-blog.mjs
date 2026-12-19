import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { build } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const CANONICAL_ORIGIN = "https://lodgehere.com.ng";
const DEFAULT_OG_IMAGE = `${CANONICAL_ORIGIN}/og-image.png`;

const noop = () => {};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function replaceOrInsertMeta(html, attr, key, content) {
  const escapedContent = escapeAttr(content);
  const regex = new RegExp(
    `<meta\\s+[^>]*${attr}=["']${key}["'][^>]*\\/?>`,
    "i"
  );
  const tag = `<meta ${attr}="${key}" content="${escapedContent}" />`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function applySeoToHtml(templateHtml, seo, bodyHtml) {
  const canonicalUrl = `${CANONICAL_ORIGIN}${
    seo.canonicalPath === "/" ? "/" : seo.canonicalPath
  }`;
  const ogImage = seo.ogImage ?? DEFAULT_OG_IMAGE;

  let html = templateHtml.replace(
    /<div id="root"><\/div>/,
    `<div id="root">${bodyHtml}</div>`
  );

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(seo.title)}</title>`
  );

  html = html.replace(
    /<link\s+rel=["']canonical["'][^>]*\/?>/i,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );

  html = replaceOrInsertMeta(html, "name", "description", seo.description);
  html = replaceOrInsertMeta(html, "name", "robots", seo.robots);
  html = replaceOrInsertMeta(html, "property", "og:type", seo.ogType ?? "website");
  html = replaceOrInsertMeta(html, "property", "og:url", canonicalUrl);
  html = replaceOrInsertMeta(html, "property", "og:title", seo.title);
  html = replaceOrInsertMeta(html, "property", "og:description", seo.description);
  html = replaceOrInsertMeta(html, "property", "og:image", ogImage);
  html = replaceOrInsertMeta(html, "name", "twitter:title", seo.title);
  html = replaceOrInsertMeta(html, "name", "twitter:description", seo.description);
  html = replaceOrInsertMeta(html, "name", "twitter:image", ogImage);

  if (seo.articleMeta?.publishedTime) {
    html = replaceOrInsertMeta(
      html,
      "property",
      "article:published_time",
      seo.articleMeta.publishedTime
    );
  }
  if (seo.articleMeta?.modifiedTime) {
    html = replaceOrInsertMeta(
      html,
      "property",
      "article:modified_time",
      seo.articleMeta.modifiedTime
    );
  }
  if (seo.articleMeta?.section) {
    html = replaceOrInsertMeta(
      html,
      "property",
      "article:section",
      seo.articleMeta.section
    );
  }

  if (seo.structuredData) {
    const jsonLd = JSON.stringify(seo.structuredData).replace(/</g, "\\u003c");
    const scriptTag = `<script type="application/ld+json" data-seo="route">${jsonLd}</script>`;
    html = html.replace("</head>", `    ${scriptTag}\n  </head>`);
  }

  return html;
}

function writeRouteHtml(routePath, html) {
  const relative = routePath.replace(/^\/+|\/+$/g, "");
  if (!relative) return;
  const outPath = path.join(distDir, `${relative}.html`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
}

async function loadPrerenderModules() {
  const virtualEntry = `
    export * as blogLib from "./src/lib/blog.ts";
    export * as seoLib from "./src/lib/seo.ts";
    export { BlogHomePage } from "./src/pages/blog/BlogHomePage.tsx";
    export { BlogArticlePage } from "./src/pages/blog/BlogArticlePage.tsx";
  `;

  const tempBundlePath = path.join(rootDir, "node_modules", ".prerender-bundle.mjs");
  await build({
    stdin: {
      contents: virtualEntry,
      resolveDir: rootDir,
      loader: "ts"
    },
    bundle: true,
    write: true,
    outfile: tempBundlePath,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    define: {
      "import.meta.env": "{}"
    },
    external: ["react", "react-dom", "react/jsx-runtime", "lucide-react"]
  });

  try {
    const { pathToFileURL } = await import("node:url");
    return await import(`${pathToFileURL(tempBundlePath).href}?t=${Date.now()}`);
  } finally {
    fs.rmSync(tempBundlePath, { force: true });
  }
}

async function main() {
  const templatePath = path.join(distDir, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error("dist/index.html not found. Run `vite build` before prerendering.");
  }
  const templateHtml = fs.readFileSync(templatePath, "utf8");

  const { blogLib, seoLib, BlogHomePage, BlogArticlePage } = await loadPrerenderModules();

  const sharedCallbacks = {
    onNavigate: noop,
    onExploreClick: noop,
    onLandlordClick: noop,
    onSignInClick: noop,
    onOpenCookieSettings: noop
  };

  const routes = [];

  // 1. /blog
  routes.push({
    path: "/blog",
    element: React.createElement(BlogHomePage, sharedCallbacks)
  });

  // 2. /blog/:slug (published articles only)
  const publishedArticles = blogLib.getPublishedArticles();
  for (const article of publishedArticles) {
    routes.push({
      path: `/blog/${article.slug}`,
      element: React.createElement(BlogArticlePage, {
        slug: article.slug,
        ...sharedCallbacks
      })
    });
  }

  for (const route of routes) {
    const bodyHtml = ReactDOMServer.renderToString(route.element);
    const seo = seoLib.getSeoForRoute(route.path);
    const fullHtml = applySeoToHtml(templateHtml, seo, bodyHtml);
    writeRouteHtml(route.path, fullHtml);
  }

  // 3. Static public routes (canonical + meta + semantic fallback HTML)
  const staticPublicRoutes = [
    {
      path: "/app/explore",
      heading: "Explore Student Lodges Near Your Campus",
      summary:
        "Browse verified student lodges near ABSU, UNN, MOUAU, FUTO, IMSU, UNIZIK and other Nigerian campuses. Filter by price and room type."
    },
    {
      path: "/privacy",
      heading: "Privacy Policy",
      summary:
        "Read the LodgeHere Privacy Policy to understand how we collect, use, store, and protect your personal information."
    },
    {
      path: "/terms",
      heading: "Terms of Service",
      summary:
        "Review the LodgeHere Terms of Service governing student accommodation discovery and landlord listings on our platform."
    },
    {
      path: "/cookies",
      heading: "Cookie Policy",
      summary:
        "Learn how LodgeHere uses cookies and similar technologies to improve platform reliability and user experience."
    },
    {
      path: "/data-deletion",
      heading: "Data Deletion Request",
      summary:
        "Learn how to request deletion of your LodgeHere account and personal data."
    }
  ];

  for (const staticRoute of staticPublicRoutes) {
    const seo = seoLib.getSeoForRoute(staticRoute.path);
    const bodyHtml = `<main><h1>${escapeHtml(staticRoute.heading)}</h1><p>${escapeHtml(staticRoute.summary)}</p></main>`;
    const fullHtml = applySeoToHtml(templateHtml, seo, bodyHtml);
    writeRouteHtml(staticRoute.path, fullHtml);
  }

  console.log(
    `Prerendered ${routes.length + staticPublicRoutes.length} routes (1 blog index, ${publishedArticles.length} articles, ${staticPublicRoutes.length} static public pages).`
  );
}

main().catch((err) => {
  console.error("Blog prerendering failed:", err);
  process.exit(1);
});
