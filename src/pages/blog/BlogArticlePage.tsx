import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Calendar, ChevronRight, Clock, List, User } from "lucide-react";
import { LandingNav } from "../../components/landing/LandingNav";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { BlogArticleCard } from "../../components/blog/BlogArticleCard";
import { BlogContentRenderer } from "../../components/blog/BlogContentRenderer";
import { BlogCtaBanner } from "../../components/blog/BlogCtaBanner";
import { BlogShareButtons } from "../../components/blog/BlogShareButtons";
import { BLOG_ARTICLES } from "../../data/blogArticles";
import { fetchPublishedCmsArticles, mergeBlogArticles } from "../../lib/blogCms";
import {
  estimateReadingTimeMinutes,
  extractTableOfContents,
  formatBlogDate,
  getAdjacentArticles,
  getArticleById,
  getArticleBySlug,
  getCategoryBySlug,
  getRelatedArticles
} from "../../lib/blog";

interface BlogArticlePageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onExploreClick: () => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
  onOpenCookieSettings: () => void;
}

export const BlogArticlePage: React.FC<BlogArticlePageProps> = ({
  slug,
  onNavigate,
  onExploreClick,
  onLandlordClick,
  onSignInClick,
  onOpenCookieSettings
}) => {
  const [allArticles, setAllArticles] = useState(BLOG_ARTICLES);
  const [cmsLoaded, setCmsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedCmsArticles()
      .then((cmsArticles) => {
        if (!active) return;
        if (cmsArticles.length > 0) {
          setAllArticles(mergeBlogArticles(BLOG_ARTICLES, cmsArticles));
        }
        setCmsLoaded(true);
      })
      .catch(() => {
        if (active) setCmsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const article = useMemo(
    () => getArticleBySlug(slug, { includeDrafts: false, articles: allArticles }),
    [slug, allArticles]
  );

  useEffect(() => {
    if (article && typeof document !== "undefined") {
      document.title = article.seoTitle || `${article.title} | LodgeHere Blog`;
    }
  }, [article]);

  const toc = useMemo(
    () => (article ? extractTableOfContents(article.content) : []),
    [article]
  );

  const readingTime = useMemo(
    () => (article ? estimateReadingTimeMinutes(article.content) : 0),
    [article]
  );

  const relatedArticles = useMemo(
    () => (article ? getRelatedArticles(article, 3, allArticles) : []),
    [article, allArticles]
  );

  const adjacent = useMemo(
    () => (article ? getAdjacentArticles(article, allArticles) : { previous: null, next: null }),
    [article, allArticles]
  );

  const category = useMemo(
    () => (article ? getCategoryBySlug(article.category) : undefined),
    [article]
  );

  const pillarArticle = useMemo(
    () =>
      article?.pillarArticleId
        ? getArticleById(article.pillarArticleId, { includeDrafts: false })
        : undefined,
    [article]
  );

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const publishedDate = article ? formatBlogDate(article.publishedAt) : null;
  const updatedDate = article ? formatBlogDate(article.updatedAt) : null;
  const canonicalUrl = article ? `https://lodgehere.com.ng/blog/${article.slug}` : "";

  return (
    <div className="min-h-screen bg-white text-brand-charcoal flex flex-col">
      <a
        href="#article-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand-charcoal focus:text-white focus:text-sm focus:font-bold focus:shadow-lg"
      >
        Skip to article content
      </a>

      <LandingNav
        onExploreClick={onExploreClick}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
        onNavigate={onNavigate}
        currentRoute={`/blog/${slug}`}
      />

      <main id="article-main" tabIndex={-1} className="flex-1">
        {!article && !cmsLoaded ? (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-3">
            <p className="text-sm text-gray-500">Loading article...</p>
          </section>
        ) : !article ? (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-charcoal">
              Article not available
            </h1>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              This article could not be found or has not been published yet.
            </p>
            <a
              href="/blog"
              onClick={(e) => handleLinkClick(e, "/blog")}
              className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold px-4 py-2.5 rounded-lg transition-colors"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Blog</span>
            </a>
          </section>
        ) : (
          <article className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
            {/* Breadcrumb Navigation */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-gray-500"
            >
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, "/")}
                className="hover:text-brand-charcoal transition-colors"
              >
                Home
              </a>
              <ChevronRight size={14} aria-hidden="true" />
              <a
                href="/blog"
                onClick={(e) => handleLinkClick(e, "/blog")}
                className="hover:text-brand-charcoal transition-colors"
              >
                Blog
              </a>
              <ChevronRight size={14} aria-hidden="true" />
              {category && (
                <>
                  <a
                    href={`/blog/category/${category.slug}`}
                    onClick={(e) => handleLinkClick(e, `/blog/category/${category.slug}`)}
                    className="hover:text-brand-charcoal transition-colors"
                  >
                    {category.name}
                  </a>
                  <ChevronRight size={14} aria-hidden="true" />
                </>
              )}
              <span className="font-medium text-brand-charcoal truncate max-w-[260px] sm:max-w-md">
                {article.title}
              </span>
            </nav>

            {/* Article Header */}
            <header className="max-w-4xl space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 text-gray-600">
                  <Clock size={14} aria-hidden="true" />
                  <span>{readingTime} min read</span>
                </span>

                {publishedDate && (
                  <span className="inline-flex items-center gap-1.5 text-gray-600">
                    <Calendar size={14} aria-hidden="true" />
                    <time dateTime={article.publishedAt ?? undefined}>{publishedDate}</time>
                  </span>
                )}

                {updatedDate && updatedDate !== publishedDate && (
                  <span className="text-gray-500">
                    Updated <time dateTime={article.updatedAt ?? undefined}>{updatedDate}</time>
                  </span>
                )}
              </div>

              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] text-brand-charcoal tracking-tight leading-[1.15]">
                {article.title}
              </h1>

              <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
                {article.excerpt}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-gray-200">
                {article.author?.name ? (
                  <div className="flex items-center gap-2.5 text-sm text-gray-700 pt-3 sm:pt-2">
                    <User size={16} className="text-gray-400" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-brand-charcoal">{article.author.name}</strong>
                      {article.author.role ? ` — ${article.author.role}` : ""}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-gray-600 pt-3 sm:pt-2">
                    <span>Published by <strong className="font-semibold text-brand-charcoal">LodgeHere Editorial</strong></span>
                  </div>
                )}

                <div className="pt-1 sm:pt-2">
                  <BlogShareButtons title={article.title} url={canonicalUrl} />
                </div>
              </div>
            </header>

            {/* Featured Image */}
            <div className="max-w-4xl rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-[16/10]">
              <img
                src={article.featuredImage.src}
                alt={article.featuredImage.alt}
                width={article.featuredImage.width}
                height={article.featuredImage.height}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Body + Table of Contents */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Mobile Table of Contents */}
              {toc.length > 0 && (
                <aside className="lg:hidden bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-brand-charcoal">
                    <List size={16} aria-hidden="true" />
                    <span>In this article</span>
                  </div>
                  <nav aria-label="Table of contents">
                    <ul className="space-y-2 text-sm">
                      {toc.map((item) => (
                        <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
                          <a
                            href={`#${item.id}`}
                            className="text-gray-600 hover:text-brand-orange-text transition-colors"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </aside>
              )}

              {/* Article Content */}
              <div className="lg:col-span-8 max-w-[68ch]">
                {pillarArticle && (
                  <div className="mb-6 p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-gray-600">
                      Part of the <strong className="text-brand-charcoal">{category?.name ?? "Guide"}</strong> series:
                    </span>
                    <a
                      href={`/blog/${pillarArticle.slug}`}
                      onClick={(e) => handleLinkClick(e, `/blog/${pillarArticle.slug}`)}
                      className="font-bold text-brand-orange-text hover:underline underline-offset-2"
                    >
                      {pillarArticle.title}
                    </a>
                  </div>
                )}

                <BlogContentRenderer blocks={article.content} onNavigate={onNavigate} />

                {/* Bottom Share + Back to Blog */}
                <div className="mt-10 pt-6 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <BlogShareButtons title={article.title} url={canonicalUrl} />
                  <a
                    href="/blog"
                    onClick={(e) => handleLinkClick(e, "/blog")}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-orange-text hover:underline underline-offset-2"
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    <span>All Blog Articles</span>
                  </a>
                </div>
              </div>

              {/* Desktop Sticky Table of Contents */}
              {toc.length > 0 && (
                <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 bg-gray-50 border border-gray-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-brand-charcoal">
                    <List size={16} aria-hidden="true" />
                    <span>Table of Contents</span>
                  </div>
                  <nav aria-label="Table of contents">
                    <ul className="space-y-2.5 text-sm">
                      {toc.map((item) => (
                        <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
                          <a
                            href={`#${item.id}`}
                            className="block text-gray-600 hover:text-brand-orange-text transition-colors leading-snug"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </aside>
              )}
            </div>

            {/* Contextual LodgeHere CTA */}
            <BlogCtaBanner
              onExploreClick={onExploreClick}
              onLandlordClick={onLandlordClick}
            />

            {/* Previous / Next Article Navigation */}
            {(adjacent.previous || adjacent.next) && (
              <nav
                aria-label="Article navigation"
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-200"
              >
                {adjacent.previous ? (
                  <a
                    href={`/blog/${adjacent.previous.slug}`}
                    onClick={(e) => handleLinkClick(e, `/blog/${adjacent.previous!.slug}`)}
                    className="p-5 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors space-y-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                      <ArrowLeft size={13} aria-hidden="true" />
                      <span>Previous Article</span>
                    </span>
                    <p className="font-display font-bold text-base text-brand-charcoal">
                      {adjacent.previous.title}
                    </p>
                  </a>
                ) : (
                  <div />
                )}

                {adjacent.next && (
                  <a
                    href={`/blog/${adjacent.next.slug}`}
                    onClick={(e) => handleLinkClick(e, `/blog/${adjacent.next!.slug}`)}
                    className="p-5 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors space-y-1.5 sm:text-right"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 sm:justify-end">
                      <span>Next Article</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </span>
                    <p className="font-display font-bold text-base text-brand-charcoal">
                      {adjacent.next.title}
                    </p>
                  </a>
                )}
              </nav>
            )}

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <section aria-label="Related articles" className="space-y-5 pt-4">
                <h2 className="font-display font-bold text-xl sm:text-2xl text-brand-charcoal">
                  Related Articles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedArticles.map((related) => (
                    <BlogArticleCard
                      key={related.id}
                      article={related}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              </section>
            )}
          </article>
        )}
      </main>

      <LandingFooter
        onExploreClick={onExploreClick}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
        onNavigateLegal={onNavigate}
        onOpenCookieSettings={onOpenCookieSettings}
        onNavigate={onNavigate}
        currentRoute={`/blog/${slug}`}
      />
    </div>
  );
};
