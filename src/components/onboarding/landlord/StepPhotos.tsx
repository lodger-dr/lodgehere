import React, { useRef, useState } from "react";
import { ListingPhoto, PhotoCategory } from "../../../types/models";
import { isSupabaseConfigured, supabase } from "../../../lib/supabase";
import { PHOTO_CATEGORY_OPTIONS } from "./LandlordStepConstants";
import {
  ArrowRight,
  AlertCircle,
  Loader2,
  Upload,
  Trash2,
  Star,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

interface StepPhotosProps {
  userId: string;
  listingId: string;
  initialPhotos: ListingPhoto[];
  onSaveAndContinue: (photos: ListingPhoto[]) => Promise<void>;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const StepPhotos: React.FC<StepPhotosProps> = ({
  userId,
  listingId,
  initialPhotos,
  onSaveAndContinue
}) => {
  const [photos, setPhotos] = useState<ListingPhoto[]>(initialPhotos);
  const [uploadCategory, setUploadCategory] = useState<PhotoCategory>("exterior");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);

    const fileArray = Array.from(files);
    const uploaded: ListingPhoto[] = [];

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      setUploadProgress(`Uploading ${i + 1} of ${fileArray.length}...`);

      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(`"${file.name}" is not a supported format. Use JPEG, PNG, or WebP.`);
        continue;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setError(`"${file.name}" exceeds the 5 MB limit.`);
        continue;
      }

      if (isSupabaseConfigured()) {
        const ext = file.name.split(".").pop() || "jpg";
        const filePath = `${userId}/${listingId}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from("listing-photos")
          .upload(filePath, file, { cacheControl: "3600", upsert: false });

        if (uploadErr) {
          setError(`Upload failed for "${file.name}": ${uploadErr.message}`);
          continue;
        }

        const { data: pubData } = supabase.storage.from("listing-photos").getPublicUrl(filePath);
        uploaded.push({
          id: `photo-${Date.now()}-${i}`,
          listing_id: listingId,
          storage_path: pubData.publicUrl,
          sort_order: photos.length + uploaded.length,
          category: uploadCategory,
          is_cover: photos.length === 0 && uploaded.length === 0
        });
      } else {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.readAsDataURL(file);
        });
        uploaded.push({
          id: `photo-${Date.now()}-${i}`,
          listing_id: listingId,
          storage_path: dataUrl,
          sort_order: photos.length + uploaded.length,
          category: uploadCategory,
          is_cover: photos.length === 0 && uploaded.length === 0
        });
      }
    }

    if (uploaded.length > 0) {
      setPhotos((prev) => [...prev, ...uploaded]);
    }
    setUploading(false);
    setUploadProgress("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const setAsCover = (index: number) => {
    setPhotos((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const reordered = [target, ...prev.filter((_, i) => i !== index)];
      return reordered.map((p, idx) => ({ ...p, sort_order: idx, is_cover: idx === 0 }));
    });
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= photos.length) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[nextIdx];
      copy[nextIdx] = temp;
      return copy.map((p, idx) => ({ ...p, sort_order: idx, is_cover: idx === 0 }));
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((p, idx) => ({ ...p, sort_order: idx, is_cover: idx === 0 }))
    );
  };

  const updateCategory = (index: number, category: PhotoCategory) => {
    setPhotos((prev) => prev.map((p, i) => (i === index ? { ...p, category } : p)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (photos.length === 0) {
      setError("Please upload at least one clear photo of this property.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const normalized = photos.map((p, idx) => ({
        ...p,
        sort_order: idx,
        is_cover: idx === 0
      }));
      await onSaveAndContinue(normalized);
    } catch (err: any) {
      setError(err?.message || "Unable to save photos. Please try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          Property photos
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Upload clear, real photos of this property (exterior, rooms, and shared facilities).
          Photos are stored for this property only.
        </p>
      </div>

      {/* Category & Upload trigger */}
      <div className="p-4 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-brand-charcoal">Photo section</span>
          <div className="flex flex-wrap gap-1.5">
            {PHOTO_CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setUploadCategory(cat.value)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  uploadCategory === cat.value
                    ? "bg-brand-charcoal text-white border-brand-charcoal"
                    : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => handleFilesSelected(e.target.files)}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full py-6 px-4 rounded-lg bg-white border border-gray-200 hover:border-brand-orange text-center flex flex-col items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 size={22} className="animate-spin text-brand-orange" />
              <span className="text-xs font-bold text-brand-charcoal">{uploadProgress}</span>
            </>
          ) : (
            <>
              <Upload size={22} className="text-brand-orange" />
              <span className="text-xs font-bold text-brand-charcoal">
                Click to upload {uploadCategory} photos
              </span>
              <span className="text-[11px] text-gray-500">
                JPEG, PNG, or WebP up to 5 MB each
              </span>
            </>
          )}
        </button>
      </div>

      {/* Preview & Reorder Grid */}
      {photos.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-brand-charcoal">
            Uploaded Photos ({photos.length}) — first photo is the cover image
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm"
              >
                <div className="relative h-36 bg-gray-100">
                  <img
                    src={photo.storage_path}
                    alt={`Property photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-brand-orange text-white text-[10px] font-bold">
                      Cover Photo
                    </span>
                  )}
                </div>

                <div className="p-2.5 flex items-center justify-between gap-2">
                  <select
                    value={photo.category || "other"}
                    onChange={(e) => updateCategory(idx, e.target.value as PhotoCategory)}
                    className="text-[11px] font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded px-2 py-1"
                  >
                    {PHOTO_CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1">
                    {idx !== 0 && (
                      <button
                        type="button"
                        onClick={() => setAsCover(idx)}
                        title="Set as cover photo"
                        className="p-1.5 rounded text-gray-500 hover:text-brand-orange hover:bg-orange-50"
                      >
                        <Star size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => movePhoto(idx, -1)}
                      disabled={idx === 0}
                      title="Move earlier"
                      className="p-1.5 rounded text-gray-500 hover:text-brand-charcoal disabled:opacity-30"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePhoto(idx, 1)}
                      disabled={idx === photos.length - 1}
                      title="Move later"
                      className="p-1.5 rounded text-gray-500 hover:text-brand-charcoal disabled:opacity-30"
                    >
                      <ChevronRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      title="Remove photo"
                      className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving || uploading}
        className="w-full py-3.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Saving photos...</span>
          </>
        ) : (
          <>
            <span>Save photos and continue</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
};
