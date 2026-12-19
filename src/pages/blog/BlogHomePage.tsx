import React, { useMemo, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { LandingNav } from "../../components/landing/LandingNav";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { BlogArticleCard } from "../../components/blog/BlogArticleCard";
import { BlogCtaBanner } from "../../components/blog/BlogCtaBanner";
import {
  getAllCategories,
  getFeaturedArticle,
  getPublishedArticles,
  searchPublishedArticles
} from "../../lib/blog";

interface BlogHomePageProps {
  onNavigate: (path: string) => void;
  onExploreClick: () => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
  onOpenCookieSettings: () => void;
}

export const BlogHomePage: React.FC<BlogHomePageProps> = ({
  onNavigate,
  onExploreClick,
  onLandlordClick,
  onSignInClick,
  onOpenCookieSettings
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const categories = useMemo(() => getAllCategories(), []);
  const publishedArticles = useMemo(() => getPublishedArticles(), []);
  const featuredArticle = useMemo(() => getFeaturedArticle(), []);

  const isSearching = searchQuery.trim().length > 0;
  const filteredArticles = useMemo(
    () => (isSearching ? searchPublishedArticles(searchQuery) : publishedArticles),
    [isSearching, searchQuery, publishedArticles]
  );

  const gridArticles = useMemo(() => {
    if (isSearching || !featuredArticle) return filteredArticles;
    return filteredArticles.filter((article) => article.id !== featuredArticle.id);
  }, [isSearching, featuredArticle, filteredArticles]);

  const handleCategoryClick = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(`/blog/category/${slug}`);
  };

  return (
    <div className="min-h-screen bg-white text-brand-charcoal flex flex-col">
      <a
        href="#blog-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand-charcoal focus:text-white focus:text-sm focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <LandingNav
        onExploreClick={onExploreClick}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
        onNavigate={onNavigate}
        currentRoute="/blog"
      />

      <main id="blog-main" tabIndex={-1} className="flex-1">
        {/* Editorial Hero */}
        <section className="border-b border-gray-200 bg-gray-50/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-bold tracking-wide text-brand-orange-text">
                LodgeHere Journal
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-brand-charcoal tracking-tight leading-[1.15]">
                Accommodation Insights, Tips &amp; Guides
              </h1>
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
                Practical resources from LodgeHere covering student accommodation, property management, tenant discovery, and renting across Nigeria.
              </p>
            </div>

            {/* Search & Category Bar */}
            <div className="space-y-4">
              <div className="relative max-w-xl">
                <Search
                  size={18}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles by title, topic, or keyword..."
                  aria-label="Search blog articles"
                  className="w-full pl-10 pr-10 py-3 rounded-lg border border-gray-300 bg-white text-sm text-brand-charcoal placeholder:text-gray-400 focus:border-brand-orange focus:outline-none"
                />
                {isSearching && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-brand-charcoal"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>

              <nav aria-label="Blog categories" className="flex flex-wrap items-center gap-2">
                <a
                  href="/blog"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate("/blog");
                  }}
                  aria-current="page"
                  className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-brand-charcoal text-white"
                >
                  All Articles
                </a>
                {categories.map((category) => (
                  <a
                    key={category.slug}
                    href={`/blog/category/${category.slug}`}
                    onClick={(e) => handleCategoryClick(e, category.slug)}
                    className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-white border border-gray-200 text-gray-700 hover:border-gray-300 hover:text-brand-charcoal transition-colors"
                  >
                    {category.name}
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
          {publishedArticles.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 sm:p-12 text-center space-y-3 max-w-2xl mx-auto">
              <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center mx-auto text-brand-orange">
                <BookOpen size={22} aria-hidden="true" />
              </div>
              <h2 className="font-display font-bold text-xl text-brand-charcoal">
                Editorial guides are being prepared
              </h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Our first articles on finding tenants, managing student lodges, and navigating campus accommodation in Nigeria are currently in draft review and will appear here once published.
              </p>
            </div>
          ) : (
            <>
              {/* Featured Article */}
              {!isSearching && featuredArticle && (
                <div className="space-y-4">
                  <h2 className="font-display font-bold text-lg text-brand-charcoal">
                    Featured Guide
                  </h2>
                  <BlogArticleCard
                    article={featuredArticle}
                    onNavigate={onNavigate}
                    featured
                  />
                </div>
              )}

              {/* Latest or Search Results */}
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-brand-charcoal">
                    {isSearching
                      ? `Search results for "${searchQuery.trim()}"`
                      : "Latest Articles"}
                  </h2>
                  <span className="text-xs sm:text-sm text-gray-500">
                    {isSearching ? filteredArticles.length : publishedArticles.length}{" "}
                    {(isSearching ? filteredArticles.length : publishedArticles.length) === 1
                      ? "article"
                      : "articles"}
                  </span>
                </div>

                {gridArticles.length === 0 ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center space-y-3">
                    <p className="text-sm sm:text-base text-gray-600">
                      {isSearching
                        ? "No published articles matched your search. Try another keyword or browse by category."
                        : "More articles will appear here as they are published."}
                    </p>
                    {isSearching && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-orange-text hover:underline"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gridArticles.map((article) => (
                      <BlogArticleCard
                        key={article.id}
                        article={article}
                        onNavigate={onNavigate}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          <BlogCtaBanner
            onExploreClick={onExploreClick}
            onLandlordClick={onLandlordClick}
          />
        </section>
      </main>

      <LandingFooter
        onExploreClick={onExploreClick}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
        onNavigateLegal={onNavigate}
        onOpenCookieSettings={onOpenCookieSettings}
        onNavigate={onNavigate}
        currentRoute="/blog"
      />
    </div>
  );
};
