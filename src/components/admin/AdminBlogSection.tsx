import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Clock,
  Edit3,
  Eye,
  FileText,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  X
} from "lucide-react";
import { BlogArticle, BlogCategorySlug, BlogStatus } from "../../types/blog";
import {
  estimateReadingTimeMinutes,
  getAllArticles,
  getAllCategories,
  getCategoryBySlug
} from "../../lib/blog";
import {
  contentBlocksToMarkdown,
  deleteCmsArticle,
  fetchAllCmsArticles,
  markdownToContentBlocks,
  mergeBlogArticles,
  saveCmsArticle,
  slugifyBlogText
} from "../../lib/blogCms";
import { BlogContentRenderer } from "../blog/BlogContentRenderer";

const FEATURED_IMAGE_OPTIONS = [
  {
    label: "Landlord Property",
    src: "/images/landlord-property.svg",
    alt: "Illustration of a Nigerian rental property"
  },
  {
    label: "Campus Lodge",
    src: "/images/hero-campus-lodge.svg",
    alt: "Illustration of campus accommodation buildings"
  },
  {
    label: "Self-Contained Apartment",
    src: "/images/sample-self-contain.svg",
    alt: "Illustration of a self-contained student apartment"
  },
  {
    label: "One-Bedroom Flat",
    src: "/images/sample-one-bedroom.svg",
    alt: "Illustration of a one-bedroom rental apartment"
  },
  {
    label: "Single Room Lodge",
    src: "/images/sample-single-room.svg",
    alt: "Illustration of a single room student lodge"
  }
];

interface EditorFormState {
  id: string;
  title: string;
  slug: string;
  slugManuallyEdited: boolean;
  category: BlogCategorySlug;
  excerpt: string;
  seoTitle: string;
  metaDescription: string;
  keywordsText: string;
  featuredImageSrc: string;
  featuredImageAlt: string;
  status: BlogStatus;
  featured: boolean;
  bodyMarkdown: string;
}

function createEmptyForm(): EditorFormState {
  return {
    id: `cms-${Date.now()}`,
    title: "",
    slug: "",
    slugManuallyEdited: false,
    category: "landlord-guides",
    excerpt: "",
    seoTitle: "",
    metaDescription: "",
    keywordsText: "",
    featuredImageSrc: FEATURED_IMAGE_OPTIONS[0].src,
    featuredImageAlt: FEATURED_IMAGE_OPTIONS[0].alt,
    status: "draft",
    featured: false,
    bodyMarkdown: ""
  };
}

function articleToForm(article: BlogArticle): EditorFormState {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    slugManuallyEdited: true,
    category: article.category,
    excerpt: article.excerpt,
    seoTitle: article.seoTitle,
    metaDescription: article.metaDescription,
    keywordsText: article.keywords.join(", "),
    featuredImageSrc: article.featuredImage.src,
    featuredImageAlt: article.featuredImage.alt,
    status: article.status,
    featured: Boolean(article.featured),
    bodyMarkdown: contentBlocksToMarkdown(article.content)
  };
}

export const AdminBlogSection: React.FC = () => {
  const staticArticles = useMemo(() => getAllArticles(), []);
  const categories = useMemo(() => getAllCategories(), []);

  const [cmsArticles, setCmsArticles] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | BlogStatus>("all");
  const [previewArticle, setPreviewArticle] = useState<BlogArticle | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [form, setForm] = useState<EditorFormState>(createEmptyForm);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadCms = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const rows = await fetchAllCmsArticles();
      setCmsArticles(rows);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Could not load CMS articles from Supabase."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCms();
  }, [loadCms]);

  const cmsIds = useMemo(() => new Set(cmsArticles.map((a) => a.id)), [cmsArticles]);

  const articles = useMemo(
    () => mergeBlogArticles(staticArticles, cmsArticles),
    [staticArticles, cmsArticles]
  );

  const filtered = useMemo(() => {
    if (statusFilter === "all") return articles;
    return articles.filter((a) => a.status === statusFilter);
  }, [articles, statusFilter]);

  const publishedCount = articles.filter((a) => a.status === "published").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;

  const openNewEditor = () => {
    setForm(createEmptyForm());
    setEditorTab("write");
    setActionError(null);
    setEditorOpen(true);
  };

  const openEditEditor = (article: BlogArticle) => {
    setForm(articleToForm(article));
    setEditorTab("write");
    setActionError(null);
    setEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setActionSuccess(null);

    const title = form.title.trim();
    const slug = slugifyBlogText(form.slug || title);
    if (!title) {
      setActionError("Please enter an article title.");
      return;
    }
    if (!slug) {
      setActionError("Please enter a valid URL slug.");
      return;
    }

    const content = markdownToContentBlocks(form.bodyMarkdown);
    if (content.length === 0) {
      setActionError("Please enter the article body content.");
      return;
    }

    const existing = articles.find((a) => a.id === form.id);
    const keywords = form.keywordsText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const excerpt =
      form.excerpt.trim() ||
      content.find((b) => b.type === "paragraph")?.text.slice(0, 180) ||
      title;

    const payload: BlogArticle = {
      id: form.id,
      title,
      slug,
      category: form.category,
      excerpt,
      content,
      featuredImage: {
        src: form.featuredImageSrc.trim() || FEATURED_IMAGE_OPTIONS[0].src,
        alt: form.featuredImageAlt.trim() || title,
        width: 1200,
        height: 750
      },
      author: existing?.author ?? null,
      publishedAt: existing?.publishedAt ?? null,
      updatedAt: new Date().toISOString(),
      seoTitle: form.seoTitle.trim() || title,
      metaDescription: form.metaDescription.trim() || excerpt,
      keywords,
      status: form.status,
      featured: form.featured,
      relatedArticleIds: existing?.relatedArticleIds ?? []
    };

    setSaving(true);
    try {
      const saved = await saveCmsArticle(payload);
      setCmsArticles((prev) => {
        const next = prev.filter((item) => item.id !== saved.id);
        return [saved, ...next];
      });
      setEditorOpen(false);
      setActionSuccess(
        `Saved "${saved.title}" (${saved.status === "published" ? "Published" : "Draft"}).`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to save article.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (article: BlogArticle) => {
    setBusyId(article.id);
    setActionError(null);
    setActionSuccess(null);
    try {
      const nextStatus: BlogStatus = article.status === "published" ? "draft" : "published";
      const saved = await saveCmsArticle({
        ...article,
        status: nextStatus
      });
      setCmsArticles((prev) => {
        const next = prev.filter((item) => item.id !== saved.id);
        return [saved, ...next];
      });
      setActionSuccess(
        `"${saved.title}" is now ${saved.status === "published" ? "Published" : "Draft"}.`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (article: BlogArticle) => {
    if (!window.confirm(`Delete "${article.title}" from the CMS? This cannot be undone.`)) {
      return;
    }
    setBusyId(article.id);
    setActionError(null);
    setActionSuccess(null);
    try {
      await deleteCmsArticle(article.id);
      setCmsArticles((prev) => prev.filter((item) => item.id !== article.id));
      setActionSuccess(`Deleted "${article.title}".`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete article.");
    } finally {
      setBusyId(null);
    }
  };

  const previewBlocks = useMemo(
    () => markdownToContentBlocks(form.bodyMarkdown),
    [form.bodyMarkdown]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-brand-charcoal">
            Blog CMS Manager
          </h2>
          <p className="text-xs text-gray-500">
            Create, edit, publish, and manage articles directly from the admin dashboard.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadCms()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-brand-charcoal transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openNewEditor}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold transition-colors"
          >
            <Plus size={15} aria-hidden="true" />
            <span>New Article</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          Could not load CMS articles from Supabase ({loadError}). Run migration{" "}
          <code className="font-mono">017_blog_posts_cms.sql</code> if the{" "}
          <code className="font-mono">blog_posts</code> table is not created yet.
        </div>
      )}

      {actionError && !editorOpen && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {actionSuccess}
        </div>
      )}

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
          {cmsArticles.length} CMS-managed · {articles.length - cmsArticles.length} built-in
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="divide-y divide-gray-200">
          {filtered.map((article) => {
            const cat = getCategoryBySlug(article.category);
            const readTime = estimateReadingTimeMinutes(article.content);
            const isCms = cmsIds.has(article.id);
            const isBusy = busyId === article.id;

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
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        isCms
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {isCms ? "CMS" : "Built-in"}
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

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewArticle(article)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-brand-charcoal transition-colors"
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditEditor(article)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-brand-charcoal transition-colors"
                  >
                    <Edit3 size={14} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleStatus(article)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-brand-charcoal transition-colors disabled:opacity-50"
                  >
                    {isBusy ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : null}
                    <span>{article.status === "published" ? "Unpublish" : "Publish"}</span>
                  </button>
                  {isCms && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(article)}
                      aria-label={`Delete ${article.title}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-xs font-semibold text-red-700 transition-colors disabled:opacity-50"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Article Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Blog Article Editor"
        >
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl"
          >
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen size={18} className="text-brand-orange shrink-0" aria-hidden="true" />
                <span className="font-display font-bold text-sm text-brand-charcoal truncate">
                  {cmsIds.has(form.id) ? "Edit CMS Article" : "New Blog Article"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {actionError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {actionError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: nextTitle,
                        slug: prev.slugManuallyEdited
                          ? prev.slug
                          : slugifyBlogText(nextTitle)
                      }));
                    }}
                    placeholder="e.g. How to Screen Tenants in Nigeria"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-brand-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        slug: slugifyBlogText(e.target.value),
                        slugManuallyEdited: true
                      }))
                    }
                    placeholder="how-to-screen-tenants-in-nigeria"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm font-mono focus:border-brand-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value as BlogStatus }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:border-brand-orange focus:outline-none"
                  >
                    <option value="draft">Draft (Hidden)</option>
                    <option value="published">Published (Public)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as BlogCategorySlug
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:border-brand-orange focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Featured Image
                  </label>
                  <select
                    value={form.featuredImageSrc}
                    onChange={(e) => {
                      const chosen = FEATURED_IMAGE_OPTIONS.find(
                        (opt) => opt.src === e.target.value
                      );
                      setForm((prev) => ({
                        ...prev,
                        featuredImageSrc: e.target.value,
                        featuredImageAlt: chosen?.alt ?? prev.featuredImageAlt
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:border-brand-orange focus:outline-none"
                  >
                    {FEATURED_IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.src} value={opt.src}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Excerpt / Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        excerpt: e.target.value,
                        metaDescription: e.target.value
                      }))
                    }
                    placeholder="Short 1-2 sentence summary shown on blog cards and Google search results..."
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-brand-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    SEO Title (optional)
                  </label>
                  <input
                    type="text"
                    value={form.seoTitle}
                    onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
                    placeholder="Defaults to Article Title"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-brand-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.keywordsText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, keywordsText: e.target.value }))
                    }
                    placeholder="tenant screening Nigeria, LodgeHere"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-brand-orange focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-gray-700">
                    Article Body (Markdown: ## Heading, - Bullet, 1. Numbered, &gt; Callout) *
                  </label>
                  <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50">
                    <button
                      type="button"
                      onClick={() => setEditorTab("write")}
                      className={`px-3 py-1 rounded-md text-xs font-semibold ${
                        editorTab === "write"
                          ? "bg-white text-brand-charcoal shadow-sm"
                          : "text-gray-600"
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("preview")}
                      className={`px-3 py-1 rounded-md text-xs font-semibold ${
                        editorTab === "preview"
                          ? "bg-white text-brand-charcoal shadow-sm"
                          : "text-gray-600"
                      }`}
                    >
                      Preview
                    </button>
                  </div>
                </div>

                {editorTab === "write" ? (
                  <textarea
                    rows={12}
                    required
                    value={form.bodyMarkdown}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, bodyMarkdown: e.target.value }))
                    }
                    placeholder={`Write or paste your article here...\n\n## 1. First Section\nParagraph text...\n\n- Bullet item 1\n- Bullet item 2`}
                    className="w-full px-3.5 py-3 rounded-lg border border-gray-300 text-sm font-mono leading-relaxed focus:border-brand-orange focus:outline-none"
                  />
                ) : (
                  <div className="p-5 rounded-lg border border-gray-200 bg-gray-50/40 min-h-[260px]">
                    {previewBlocks.length === 0 ? (
                      <p className="text-xs text-gray-500">Nothing to preview yet.</p>
                    ) : (
                      <BlogContentRenderer blocks={previewBlocks} />
                    )}
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                  className="rounded border-gray-300 text-brand-orange focus:ring-brand-orange"
                />
                <span>Feature this article at the top of /blog</span>
              </label>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold transition-colors disabled:opacity-50"
              >
                {saving && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
                <span>{saving ? "Saving..." : "Save Article"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Article Preview Modal */}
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
              <div className="space-y-2 border-b border-gray-200 pb-4">
                <p className="text-xs text-gray-500 font-mono">
                  SEO Title: {previewArticle.seoTitle}
                </p>
                <p className="text-xs text-gray-500">
                  Meta Description: {previewArticle.metaDescription}
                </p>
                <h2 className="font-display font-extrabold text-2xl text-brand-charcoal pt-2">
                  {previewArticle.title}
                </h2>
              </div>

              <BlogContentRenderer blocks={previewArticle.content} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
