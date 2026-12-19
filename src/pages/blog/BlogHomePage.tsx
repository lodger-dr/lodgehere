import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, FolderOpen, Search, X } from "lucide-react";
import { LandingNav } from "../../components/landing/LandingNav";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { BlogArticleCard } from "../../components/blog/BlogArticleCard";
import { BlogCtaBanner } from "../../components/blog/BlogCtaBanner";
import { BLOG_ARTICLES } from "../../data/blogArticles";
import { fetchPublishedCmsArticles, mergeBlogArticles } from "../../lib/blogCms";
import {
  getAllCategories,
  getArticlesByCategory,
  getCategoryPillarArticle,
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
  const [allArticles, setAllArticles] = useState(BLOG_ARTICLES);

  useEffect(() => {
    let active = true;
    fetchPublishedCmsArticles()
      .then((cmsArticles) => {
        if (active && cmsArticles.length > 0) {
          setAllArticles(mergeBlogArticles(BLOG_ARTICLES, cmsArticles));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => getAllCategories(), []);
  const publishedArticles = useMemo(() => getPublishedArticles(allArticles), [allArticles]);
  const featuredArticle = useMemo(() => getFeaturedArticle(allArticles), [allArticles]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const isSearching = searchQuery.trim().length > 0;
  const filteredArticles = useMemo(
    () => (isSearching ? searchPublishedArticles(searchQuery, undefined, allArticles) : publishedArticles),
    [isSearching, searchQuery, publishedArticles, allArticles]
  );

  const gridArticles = useMemo(() => {
    if (isSearching || !featuredArticle) return filteredArticles;
    return filteredArticles.filter((article) => article.id !== featuredArticle.id);
  }, [isSearching, featuredArticle, filteredArticles]);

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

            {/* Search Bar */}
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
                        ? "No published articles matched your search. Try another keyword."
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

              {/* Topic Hubs & Crawl Directory */}
              {!isSearching && (
                <div className="pt-4 border-t border-gray-200 space-y-6">
                  <div className="space-y-1.5">
                    <h2 className="font-display font-bold text-xl sm:text-2xl text-brand-charcoal">
                      Browse by Topic
                    </h2>
                    <p className="text-sm text-gray-600">
                      Explore organized guides by topic, or jump straight to each pillar guide.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {categories.map((cat) => {
                      const catArticles = getArticlesByCategory(cat.slug, publishedArticles);
                      const pillar = getCategoryPillarArticle(cat.slug, publishedArticles);
                      return (
                        <section
                          key={cat.slug}
                          className="bg-gray-50/70 border border-gray-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display font-bold text-base text-brand-charcoal">
                                <a
                                  href={`/blog/category/${cat.slug}`}
                                  onClick={(e) =>
                                    handleLinkClick(e, `/blog/category/${cat.slug}`)
                                  }
                                  className="hover:text-brand-orange-text transition-colors inline-flex items-center gap-1.5"
                                >
                                  <FolderOpen size={15} className="text-brand-orange" aria-hidden="true" />
                                  <span>{cat.name}</span>
                                </a>
                              </h3>
                              <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">
                                {catArticles.length}{" "}
                                {catArticles.length === 1 ? "guide" : "guides"}
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                              {cat.description}
                            </p>

                            {catArticles.length > 0 && (
                              <ul className="pt-1 space-y-1.5 text-xs sm:text-sm">
                                {catArticles.map((art) => (
                                  <li key={art.id}>
                                    <a
                                      href={`/blog/${art.slug}`}
                                      onClick={(e) =>
                                        handleLinkClick(e, `/blog/${art.slug}`)
                                      }
                                      className={`hover:text-brand-orange-text hover:underline underline-offset-2 transition-colors ${
                                        pillar?.id === art.id
                                          ? "font-semibold text-brand-charcoal"
                                          : "text-gray-600"
                                      }`}
                                    >
                                      {pillar?.id === art.id ? `Start here: ${art.title}` : art.title}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div>
                            <a
                              href={`/blog/category/${cat.slug}`}
                              onClick={(e) =>
                                handleLinkClick(e, `/blog/category/${cat.slug}`)
                              }
                              className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange-text hover:underline underline-offset-2"
                            >
                              <span>View {cat.name}</span>
                              <ArrowRight size={13} aria-hidden="true" />
                            </a>
                          </div>
                        </section>
                      );
                    })}
                  </div>
                </div>
              )}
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
