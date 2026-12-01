import React, { useState } from "react";
import {
  LandlordRelationship,
  PropertyVerificationDocument,
  VerificationDocumentType
} from "../../../types/models";
import { isSupabaseConfigured, supabase } from "../../../lib/supabase";
import { VERIFICATION_DOC_TYPES } from "./LandlordStepConstants";
import {
  ArrowRight,
  AlertCircle,
  Loader2,
  Lock,
  Upload,
  FileCheck2,
  Trash2
} from "lucide-react";

interface StepVerificationProps {
  userId: string;
  landlordId: string;
  listingId: string;
  relationshipType: LandlordRelationship;
  initialDocs: PropertyVerificationDocument[];
  onSaveAndContinue: (docs: PropertyVerificationDocument[]) => Promise<void>;
}

const ALLOWED_DOC_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_DOC_BYTES = 10 * 1024 * 1024;

export const StepVerification: React.FC<StepVerificationProps> = ({
  userId,
  landlordId,
  listingId,
  relationshipType,
  initialDocs,
  onSaveAndContinue
}) => {
  const [docs, setDocs] = useState<PropertyVerificationDocument[]>(initialDocs);
  const [uploadingType, setUploadingType] = useState<VerificationDocumentType | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const visibleDocSlots = VERIFICATION_DOC_TYPES.filter((slot) => {
    if (slot.type === "ownership_proof" && relationshipType === "agent") return false;
    if (slot.type === "management_authorisation" && relationshipType === "owner") return false;
    return true;
  });

  const handleUpload = async (docType: VerificationDocumentType, file: File | null) => {
    if (!file) return;
    setError("");

    if (!ALLOWED_DOC_TYPES.includes(file.type)) {
      setError(`"${file.name}" is not supported. Upload a PDF, JPEG, PNG, or WebP file.`);
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setError(`"${file.name}" exceeds the 10 MB limit.`);
      return;
    }

    setUploadingType(docType);
    try {
      let storagePath = `local/${userId}/${listingId}/${file.name}`;
      let createdRecord: PropertyVerificationDocument = {
        id: `vdoc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        listing_id: listingId,
        landlord_id: landlordId,
        document_type: docType,
        storage_path: storagePath,
        file_name: file.name,
        status: "pending",
        created_at: new Date().toISOString()
      };

      if (isSupabaseConfigured()) {
        const ext = file.name.split(".").pop() || "pdf";
        storagePath = `${userId}/${listingId}/${docType}-${Date.now()}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from("verification-docs")
          .upload(storagePath, file, { cacheControl: "3600", upsert: false });

        if (uploadErr) {
          throw new Error(uploadErr.message);
        }

        const { data: inserted, error: dbErr } = await (
          supabase.from("property_verification_documents") as any
        )
          .insert({
            listing_id: listingId,
            landlord_id: landlordId,
            document_type: docType,
            storage_path: storagePath,
            file_name: file.name,
            status: "pending"
          })
          .select()
          .single();

        if (dbErr) {
          throw new Error(dbErr.message);
        }
        if (inserted) {
          createdRecord = inserted as PropertyVerificationDocument;
        }
      }

      setDocs((prev) => [...prev, createdRecord]);
    } catch (err: any) {
      setError(err?.message || "Unable to upload document. Please try again.");
    } finally {
      setUploadingType(null);
    }
  };

  const handleRemoveDoc = async (doc: PropertyVerificationDocument) => {
    setError("");
    if (isSupabaseConfigured() && !doc.id.startsWith("vdoc-")) {
      await (supabase.from("property_verification_documents") as any)
        .delete()
        .eq("id", doc.id);
      await supabase.storage.from("verification-docs").remove([doc.storage_path]);
    }
    setDocs((prev) => prev.filter((d) => d.id !== doc.id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasId = docs.some((d) => d.document_type === "government_id");
    const hasAuthorityDoc =
      relationshipType === "agent"
        ? docs.some((d) => d.document_type === "management_authorisation")
        : docs.some((d) => d.document_type === "ownership_proof");

    if (!hasId || !hasAuthorityDoc) {
      setError(
        relationshipType === "agent"
          ? "Please upload your valid ID and management authorisation document before continuing."
          : "Please upload your valid ID and proof of ownership before continuing."
      );
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSaveAndContinue(docs);
    } catch (err: any) {
      setError(err?.message || "Unable to save verification information.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
          Property verification
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Provide evidence showing you are authorised to list this property on LodgeHere.
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-gray-900 text-white flex items-start gap-2.5 text-xs leading-relaxed">
        <Lock size={16} className="text-brand-orange shrink-0 mt-0.5" />
        <span>
          <strong>Private &amp; secure:</strong> Verification documents are accessible only to
          authorised LodgeHere reviewers. They are never shown on public student listings.
        </span>
      </div>

      <div className="space-y-3">
        {visibleDocSlots.map((slot) => {
          const uploadedForSlot = docs.filter((d) => d.document_type === slot.type);
          const isRequired = slot.requiredFor !== "optional";
          const isUploadingThis = uploadingType === slot.type;

          return (
            <div
              key={slot.type}
              className="p-4 rounded-xl border border-gray-200 bg-white space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-brand-charcoal">
                    {slot.title}{" "}
                    {isRequired && <span className="text-red-500">*</span>}
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                    {slot.reason}
                  </p>
                </div>
              </div>

              {uploadedForSlot.length > 0 && (
                <div className="space-y-1.5">
                  {uploadedForSlot.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileCheck2 size={15} className="text-emerald-600 shrink-0" />
                        <span className="font-medium text-emerald-900 truncate">
                          {doc.file_name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc(doc)}
                        className="text-gray-400 hover:text-red-600 p-1"
                        title="Remove document"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-gray-200 hover:border-brand-orange text-xs font-semibold text-brand-charcoal cursor-pointer bg-gray-50 hover:bg-orange-50/40 transition-colors">
                {isUploadingThis ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-brand-orange" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload size={14} className="text-brand-orange" />
                    <span>
                      {uploadedForSlot.length > 0 ? "Upload another file" : "Choose file (PDF or Image)"}
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  disabled={isUploadingThis}
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    handleUpload(slot.type, f);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving || uploadingType !== null}
        className="w-full py-3.5 px-4 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Saving verification...</span>
          </>
        ) : (
          <>
            <span>Save verification information and continue</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
};
