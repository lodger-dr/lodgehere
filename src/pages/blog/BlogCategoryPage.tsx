import React, { useMemo, useState } from "react";
import { ArrowLeft, BookOpen, ChevronRight, Search, X } from "lucide-react";
import { LandingNav } from "../../components/landing/LandingNav";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { BlogArticleCard } from "../../components/blog/BlogArticleCard";
import { BlogCtaBanner } from "../../components/blog/BlogCtaBanner";
import {
  getAllCategories,
  getCategoryBySlug,
  searchPublishedArticles
} from "../../lib/blog";

interface BlogCategoryPageProps {
  categorySlug: string;
  onNavigate: (path: string) => void;
  onExploreClick: () => void;
  onLandlordClick: () => void;
  onSignInClick: () => void;
  onOpenCookieSettings: () => void;
}

export const BlogCategoryPage: React.FC<BlogCategoryPageProps> = ({
  categorySlug,
  onNavigate,
  onExploreClick,
  onLandlordClick,
  onSignInClick,
  onOpenCookieSettings
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const categories = useMemo(() => getAllCategories(), []);
  const activeCategory = useMemo(() => getCategoryBySlug(categorySlug), [categorySlug]);

  const articles = useMemo(() => {
    if (!activeCategory) return [];
    return searchPublishedArticles(searchQuery, activeCategory.slug);
  }, [activeCategory, searchQuery]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="min-h-screen bg-white text-brand-charcoal flex flex-col">
      <a
        href="#category-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand-charcoal focus:text-white focus:text-sm focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <LandingNav
        onExploreClick={onExploreClick}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
        onNavigate={onNavigate}
        currentRoute={`/blog/category/${categorySlug}`}
      />

      <main id="category-main" tabIndex={-1} className="flex-1">
        {!activeCategory ? (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-charcoal">
              Category not found
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              The blog category you are looking for does not exist or may have moved.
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
          <>
            <section className="border-b border-gray-200 bg-gray-50/70">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500">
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
                  <span className="font-semibold text-brand-charcoal">{activeCategory.name}</span>
                </nav>

                <div className="max-w-3xl space-y-3">
                  <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-charcoal tracking-tight">
                    {activeCategory.name}
                  </h1>
                  <p className="text-base text-gray-600 leading-relaxed">
                    {activeCategory.description}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="relative max-w-md">
                    <Search
                      size={17}
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search in ${activeCategory.name}...`}
                      aria-label={`Search articles in ${activeCategory.name}`}
                      className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-gray-300 bg-white text-sm text-brand-charcoal placeholder:text-gray-400 focus:border-brand-orange focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-brand-charcoal"
                      >
                        <X size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <nav aria-label="Blog categories" className="flex flex-wrap items-center gap-2">
                    <a
                      href="/blog"
                      onClick={(e) => handleLinkClick(e, "/blog")}
                      className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-white border border-gray-200 text-gray-700 hover:border-gray-300 hover:text-brand-charcoal transition-colors"
                    >
                      All Articles
                    </a>
                    {categories.map((cat) => {
                      const isActive = cat.slug === activeCategory.slug;
                      return (
                        <a
                          key={cat.slug}
                          href={`/blog/category/${cat.slug}`}
                          onClick={(e) => handleLinkClick(e, `/blog/category/${cat.slug}`)}
                          aria-current={isActive ? "page" : undefined}
                          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                            isActive
                              ? "bg-brand-charcoal text-white"
                              : "bg-white border border-gray-200 text-gray-700 hover:border-gray-300 hover:text-brand-charcoal"
                          }`}
                        >
                          {cat.name}
                        </a>
                      );
                    })}
                  </nav>
                </div>
              </div>
            </section>

            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
              {articles.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 sm:p-10 text-center space-y-3 max-w-2xl mx-auto">
                  <div className="w-11 h-11 rounded-xl bg-white border border-gray-200 flex items-center justify-center mx-auto text-brand-orange">
                    <BookOpen size={20} aria-hidden="true" />
                  </div>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-brand-charcoal">
                    {searchQuery.trim()
                      ? `No published articles matched "${searchQuery.trim()}"`
                      : `No published articles in ${activeCategory.name} yet`}
                  </h2>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {searchQuery.trim()
                      ? "Try clearing your search or browsing other categories."
                      : "Articles in this category are currently being prepared for publication."}
                  </p>
                  <div className="pt-1">
                    {searchQuery.trim() ? (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="text-sm font-bold text-brand-orange-text hover:underline"
                      >
                        Clear search
                      </button>
                    ) : (
                      <a
                        href="/blog"
                        onClick={(e) => handleLinkClick(e, "/blog")}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-orange-text hover:underline"
                      >
                        <ArrowLeft size={14} aria-hidden="true" />
                        <span>View all blog categories</span>
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {articles.map((article) => (
                    <BlogArticleCard
                      key={article.id}
                      article={article}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              )}

              <BlogCtaBanner
                onExploreClick={onExploreClick}
                onLandlordClick={onLandlordClick}
              />
            </section>
          </>
        )}
      </main>

      <LandingFooter
        onExploreClick={onExploreClick}
        onLandlordClick={onLandlordClick}
        onSignInClick={onSignInClick}
        onNavigateLegal={onNavigate}
        onOpenCookieSettings={onOpenCookieSettings}
        onNavigate={onNavigate}
        currentRoute={`/blog/category/${categorySlug}`}
      />
    </div>
  );
};
