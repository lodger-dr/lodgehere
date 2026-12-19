import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const ORIGIN = "https://lodgehere.com.ng";
const today = new Date().toISOString().slice(0, 10);

const STATIC_URLS = [
  { loc: "/", lastmod: "2026-12-03", changefreq: "weekly", priority: "1.0" },
  { loc: "/app/explore", lastmod: "2026-12-03", changefreq: "daily", priority: "0.9" },
  { loc: "/blog", lastmod: today, changefreq: "daily", priority: "0.8" },
  { loc: "/privacy", lastmod: "2026-12-03", changefreq: "monthly", priority: "0.4" },
  { loc: "/terms", lastmod: "2026-12-03", changefreq: "monthly", priority: "0.4" },
  { loc: "/cookies", lastmod: "2026-12-03", changefreq: "monthly", priority: "0.3" },
  { loc: "/data-deletion", lastmod: "2026-12-03", changefreq: "monthly", priority: "0.3" }
];

function extractCategorySlugs() {
  const filePath = path.join(rootDir, "src", "data", "blogCategories.ts");
  const content = fs.readFileSync(filePath, "utf8");
  const matches = [...content.matchAll(/slug:\s*"([^"]+)"/g)];
  return matches.map((m) => m[1]);
}

function extractPublishedArticles() {
  const filePath = path.join(rootDir, "src", "data", "blogArticles.ts");
  const content = fs.readFileSync(filePath, "utf8");

  // Split by article object starts (`id: "article-`)
  const chunks = content.split(/id:\s*"article-/).slice(1);
  const published = [];

  for (const chunk of chunks) {
    const slugMatch = chunk.match(/slug:\s*"([^"]+)"/);
    const statusMatch = chunk.match(/status:\s*"(draft|published)"/);
    const updatedMatch = chunk.match(/updatedAt:\s*"([^"]+)"/);
    const publishedMatch = chunk.match(/publishedAt:\s*"([^"]+)"/);

    if (slugMatch && statusMatch?.[1] === "published") {
      const lastmod = (updatedMatch?.[1] || publishedMatch?.[1] || today).slice(0, 10);
      published.push({
        loc: `/blog/${slugMatch[1]}`,
        lastmod,
        changefreq: "monthly",
        priority: "0.7"
      });
    }
  }

  return published;
}

const categoryUrls = extractCategorySlugs().map((slug) => ({
  loc: `/blog/category/${slug}`,
  lastmod: today,
  changefreq: "weekly",
  priority: "0.6"
}));

const articleUrls = extractPublishedArticles();
const allUrls = [...STATIC_URLS, ...categoryUrls, ...articleUrls];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (entry) => `  <url>
    <loc>${ORIGIN}${entry.loc}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

const outputPath = path.join(rootDir, "public", "sitemap.xml");
fs.writeFileSync(outputPath, xml, "utf8");
console.log(
  `Generated sitemap.xml with ${allUrls.length} URLs (${categoryUrls.length} blog categories, ${articleUrls.length} published articles).`
);
