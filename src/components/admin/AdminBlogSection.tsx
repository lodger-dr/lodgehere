import React, { useMemo, useState } from "react";
import { BookOpen, Eye, FileText, Globe, Clock, X } from "lucide-react";
import { BlogArticle, BlogStatus } from "../../types/blog";
import {
  estimateReadingTimeMinutes,
  getAllArticles,
  getAllCategories,
  getCategoryBySlug
} from "../../lib/blog";
import { BlogContentRenderer } from "../blog/BlogContentRenderer";

export const AdminBlogSection: React.FC = () => {
  const articles = useMemo(() => getAllArticles(), []);
  const categories = useMemo(() => getAllCategories(), []);
  const [statusFilter, setStatusFilter] = useState<"all" | BlogStatus>("all");
  const [previewArticle, setPreviewArticle] = useState<BlogArticle | null>(null);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return articles;
    return articles.filter((a) => a.status === statusFilter);
  }, [articles, statusFilter]);

  const publishedCount = articles.filter((a) => a.status === "published").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs font-medium text-gray-500">Total Articles</p>
          <p className="text-2xl font-extrabold text-brand-charcoal mt-1">{articles.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs font-medium text-gray-500">Published (Public)</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{publishedCount}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs font-medium text-gray-500">Drafts (Hidden)</p>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">{draftCount}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["all", "published", "draft"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                statusFilter === status
                  ? "bg-brand-charcoal text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500">
          Categories: {categories.map((c) => c.name).join(" · ")}
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="divide-y divide-gray-200">
          {filtered.map((article) => {
            const cat = getCategoryBySlug(article.category);
            const readTime = estimateReadingTimeMinutes(article.content);
            return (
              <div
                key={article.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/70 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        article.status === "published"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {article.status === "published" ? (
                        <Globe size={11} aria-hidden="true" />
                      ) : (
                        <FileText size={11} aria-hidden="true" />
                      )}
                      {article.status === "published" ? "Published" : "Draft"}
                    </span>
                    {cat && (
                      <span className="text-xs font-semibold text-brand-orange-text">
                        {cat.name}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                      <Clock size={11} aria-hidden="true" />
                      {readTime} min read
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-brand-charcoal">
                    {article.title}
                  </h3>
                  <p className="text-xs text-gray-500 font-mono truncate">
                    /blog/{article.slug}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewArticle(article)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-brand-charcoal transition-colors"
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>Preview</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {previewArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview: ${previewArticle.title}`}
        >
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen size={18} className="text-brand-orange shrink-0" aria-hidden="true" />
                <span className="font-display font-bold text-sm text-brand-charcoal truncate">
                  Article Preview ({previewArticle.status})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewArticle(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-1.5 text-xs">
                <p>
                  <strong className="text-brand-charcoal">SEO Title:</strong>{" "}
                  <span className="text-gray-600">{previewArticle.seoTitle}</span>
                </p>
                <p>
                  <strong className="text-brand-charcoal">Meta Description:</strong>{" "}
                  <span className="text-gray-600">{previewArticle.metaDescription}</span>
                </p>
                <p>
                  <strong className="text-brand-charcoal">URL:</strong>{" "}
                  <span className="font-mono text-gray-600">/blog/{previewArticle.slug}</span>
                </p>
              </div>

              <div className="space-y-3">
                <h2 className="font-display font-extrabold text-2xl text-brand-charcoal">
                  {previewArticle.title}
                </h2>
                <p className="text-sm text-gray-600">{previewArticle.excerpt}</p>
              </div>

              <BlogContentRenderer blocks={previewArticle.content} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
