import React from "react";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import { BlogArticle } from "../../types/blog";
import { estimateReadingTimeMinutes, formatBlogDate, getCategoryBySlug } from "../../lib/blog";

interface BlogArticleCardProps {
  article: BlogArticle;
  onNavigate: (path: string) => void;
  featured?: boolean;
}

export const BlogArticleCard: React.FC<BlogArticleCardProps> = ({
  article,
  onNavigate,
  featured = false
}) => {
  const category = getCategoryBySlug(article.category);
  const readingTime = estimateReadingTimeMinutes(article.content);
  const formattedDate = formatBlogDate(article.publishedAt);
  const articleHref = `/blog/${article.slug}`;
  const categoryHref = `/blog/category/${article.category}`;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  if (featured) {
    return (
      <article className="group bg-white border border-gray-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors duration-150 hover:border-gray-300">
        <a
          href={articleHref}
          onClick={(e) => handleLinkClick(e, articleHref)}
          className="lg:col-span-6 block bg-gray-50 overflow-hidden aspect-[16/10] lg:aspect-auto lg:min-h-[320px]"
        >
          <img
            src={article.featuredImage.src}
            alt={article.featuredImage.alt}
            width={article.featuredImage.width}
            height={article.featuredImage.height}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </a>

        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {category && (
                <a
                  href={categoryHref}
                  onClick={(e) => handleLinkClick(e, categoryHref)}
                  className="inline-block px-2.5 py-1 rounded-lg bg-brand-orange-light text-brand-orange-text font-semibold hover:bg-orange-100 transition-colors"
                >
                  {category.name}
                </a>
              )}
              {formattedDate && (
                <span className="inline-flex items-center gap-1.5 text-gray-600">
                  <Calendar size={13} aria-hidden="true" />
                  <time dateTime={article.publishedAt ?? undefined}>{formattedDate}</time>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 text-gray-600">
                <Clock size={13} aria-hidden="true" />
                <span>{readingTime} min read</span>
              </span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-charcoal tracking-tight leading-snug">
              <a
                href={articleHref}
                onClick={(e) => handleLinkClick(e, articleHref)}
                className="hover:text-brand-orange-text transition-colors"
              >
                {article.title}
              </a>
            </h2>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              {article.excerpt}
            </p>
          </div>

          <div>
            <a
              href={articleHref}
              onClick={(e) => handleLinkClick(e, articleHref)}
              className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold px-4 py-2.5 rounded-lg transition-colors duration-150"
            >
              <span>Read article</span>
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-gray-300">
      <div>
        <a
          href={articleHref}
          onClick={(e) => handleLinkClick(e, articleHref)}
          className="block bg-gray-50 overflow-hidden aspect-[16/10]"
        >
          <img
            src={article.featuredImage.src}
            alt={article.featuredImage.alt}
            width={article.featuredImage.width}
            height={article.featuredImage.height}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </a>

        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {category && (
              <a
                href={categoryHref}
                onClick={(e) => handleLinkClick(e, categoryHref)}
                className="inline-block px-2.5 py-1 rounded-lg bg-brand-orange-light text-brand-orange-text font-semibold hover:bg-orange-100 transition-colors"
              >
                {category.name}
              </a>
            )}
            <span className="inline-flex items-center gap-1 text-gray-600">
              <Clock size={12} aria-hidden="true" />
              <span>{readingTime} min read</span>
            </span>
          </div>

          <h3 className="font-display font-bold text-lg sm:text-xl text-brand-charcoal leading-snug">
            <a
              href={articleHref}
              onClick={(e) => handleLinkClick(e, articleHref)}
              className="hover:text-brand-orange-text transition-colors"
            >
              {article.title}
            </a>
          </h3>

          <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
            {article.excerpt}
          </p>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-3 text-xs">
        {formattedDate ? (
          <time dateTime={article.publishedAt ?? undefined} className="text-gray-500">
            {formattedDate}
          </time>
        ) : (
          <span className="text-gray-500">Guide</span>
        )}
        <a
          href={articleHref}
          onClick={(e) => handleLinkClick(e, articleHref)}
          className="inline-flex items-center gap-1.5 font-bold text-brand-orange-text hover:underline underline-offset-2"
        >
          <span>Read more</span>
          <ArrowRight size={14} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
};
