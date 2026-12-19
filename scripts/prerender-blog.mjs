import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { createServer } from "vite";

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
  const relative = routePath.replace(/^\/+/, "");
  const outDir = path.join(distDir, relative);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
}

async function main() {
  const templatePath = path.join(distDir, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error("dist/index.html not found. Run `vite build` before prerendering.");
  }
  const templateHtml = fs.readFileSync(templatePath, "utf8");

  const vite = await createServer({
    root: rootDir,
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent"
  });

  try {
    const blogLib = await vite.ssrLoadModule("/src/lib/blog.ts");
    const seoLib = await vite.ssrLoadModule("/src/lib/seo.ts");
    const { BlogHomePage } = await vite.ssrLoadModule("/src/pages/blog/BlogHomePage.tsx");
    const { BlogCategoryPage } = await vite.ssrLoadModule(
      "/src/pages/blog/BlogCategoryPage.tsx"
    );
    const { BlogArticlePage } = await vite.ssrLoadModule(
      "/src/pages/blog/BlogArticlePage.tsx"
    );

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

    // 2. /blog/category/:slug
    const categories = blogLib.getAllCategories();
    for (const category of categories) {
      routes.push({
        path: `/blog/category/${category.slug}`,
        element: React.createElement(BlogCategoryPage, {
          categorySlug: category.slug,
          ...sharedCallbacks
        })
      });
    }

    // 3. /blog/:slug (published articles only)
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

    console.log(
      `Prerendered ${routes.length} blog routes (1 index, ${categories.length} categories, ${publishedArticles.length} articles).`
    );
  } finally {
    await vite.close();
  }
}

main().catch((err) => {
  console.error("Blog prerendering failed:", err);
  process.exit(1);
});
