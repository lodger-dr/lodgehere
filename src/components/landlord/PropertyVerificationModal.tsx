import React, { useEffect, useState } from "react";
import {
  LandlordRelationship,
  Listing,
  OwnershipVerificationStatus,
  PropertyVerificationDocument,
  VerificationDocumentType
} from "../../types/models";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import { Modal } from "../common/Modal";
import { Badge } from "../common/Badge";
import { Button } from "../common/Button";
import {
  Lock,
  Upload,
  FileCheck2,
  AlertCircle,
  Loader2,
  RefreshCw,
  CheckCircle2,
  Clock
} from "lucide-react";

interface PropertyVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
  userId: string;
  landlordId: string;
  relationshipType: LandlordRelationship;
  onUpdated: () => Promise<void> | void;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_BYTES = 10 * 1024 * 1024;

const STATUS_BADGE: Record<
  OwnershipVerificationStatus,
  { label: string; variant: "available" | "pending" | "unavailable" | "neutral" | "brand" }
> = {
  not_submitted: { label: "Not Submitted", variant: "neutral" },
  pending_verification: { label: "Pending Verification", variant: "pending" },
  verified: { label: "Verified", variant: "available" },
  rejected: { label: "Rejected", variant: "unavailable" },
  changes_requested: { label: "Changes Requested", variant: "brand" }
};

export const PropertyVerificationModal: React.FC<PropertyVerificationModalProps> = ({
  isOpen,
  onClose,
  listing,
  userId,
  landlordId,
  relationshipType,
  onUpdated
}) => {
  const [docs, setDocs] = useState<PropertyVerificationDocument[]>([]);
  const [uploadingType, setUploadingType] = useState<VerificationDocumentType | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (listing && isOpen) {
      setDocs((listing.verification_documents || []).filter((d) => d.is_active !== false));
      setError("");
      setSuccessMsg("");
    }
  }, [listing, isOpen]);

  if (!listing) return null;

  const status: OwnershipVerificationStatus =
    listing.ownership_verification_status || "not_submitted";
  const statusInfo = STATUS_BADGE[status];

  const authorityType: VerificationDocumentType =
    relationshipType === "agent" ? "management_authorisation" : "ownership_proof";

  const slots: {
    type: VerificationDocumentType;
    title: string;
    description: string;
    required: boolean;
  }[] = [
    {
      type: "government_id",
      title: "Valid Identification",
      description: "Identity document for the person responsible for this listing.",
      required: true
    },
    {
      type: authorityType,
      title:
        relationshipType === "agent"
          ? "Proof of Management Authority"
          : "Proof of Ownership",
      description:
        relationshipType === "agent"
          ? "Signed management agreement or owner authorisation letter for this property."
          : "Utility bill, deed, tenancy/management agreement, or property receipt.",
      required: true
    },
    {
      type: "property_evidence",
      title: "Additional Property Evidence (Optional)",
      description: "Supporting evidence such as lodge registration or a caretaker letter.",
      required: false
    }
  ];

  const handleUploadOrReplace = async (
    docType: VerificationDocumentType,
    file: File | null,
    replaceDoc?: PropertyVerificationDocument
  ) => {
    if (!file) return;
    setError("");
    setSuccessMsg("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(`"${file.name}" is not supported. Upload a PDF, JPEG, PNG, or WebP file.`);
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(`"${file.name}" exceeds the 10 MB limit.`);
      return;
    }

    setUploadingType(docType);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
      const randomName =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const storagePath = `${userId}/${listing.id}/${docType}-${randomName}.${ext}`;

      if (isSupabaseConfigured()) {
        const { error: uploadErr } = await supabase.storage
          .from("verification-docs")
          .upload(storagePath, file, { cacheControl: "3600", upsert: false });

        if (uploadErr) throw new Error(uploadErr.message);

        const { data: inserted, error: dbErr } = await (
          supabase.from("property_verification_documents") as any
        )
          .insert({
            listing_id: listing.id,
            landlord_id: landlordId,
            document_type: docType,
            storage_path: storagePath,
            file_name: file.name,
            status: "pending",
            is_active: true
          })
          .select()
          .single();

        if (dbErr) throw new Error(dbErr.message);

        // Preserve audit history when replacing a prior document
        if (replaceDoc && !replaceDoc.id.startsWith("vdoc-")) {
          await (supabase.from("property_verification_documents") as any)
            .update({ is_active: false, replaced_by: inserted.id })
            .eq("id", replaceDoc.id);
        }

        setDocs((prev) => [
          ...prev.filter((d) => !replaceDoc || d.id !== replaceDoc.id),
          inserted as PropertyVerificationDocument
        ]);
      } else {
        const localDoc: PropertyVerificationDocument = {
          id: `vdoc-${Date.now()}`,
          listing_id: listing.id,
          landlord_id: landlordId,
          document_type: docType,
          storage_path: storagePath,
          file_name: file.name,
          status: "pending",
          is_active: true,
          created_at: new Date().toISOString()
        };
        setDocs((prev) => [
          ...prev.filter((d) => !replaceDoc || d.id !== replaceDoc.id),
          localDoc
        ]);
      }

      setSuccessMsg(`"${file.name}" uploaded for ${listing.title}.`);
      await onUpdated();
    } catch (err: any) {
      setError(err?.message || "Unable to upload document. Please try again.");
    } finally {
      setUploadingType(null);
    }
  };

  const hasId = docs.some((d) => d.document_type === "government_id");
  const hasAuthority = docs.some(
    (d) => d.document_type === "ownership_proof" || d.document_type === "management_authorisation"
  );

  const handleSubmitForReview = async () => {
    if (!hasId || !hasAuthority) {
      setError("Please upload both Valid Identification and Proof of Ownership / Authority first.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      if (isSupabaseConfigured()) {
        const { error: rpcErr } = await (supabase as any).rpc(
          "submit_property_verification_docs",
          { p_listing_id: listing.id }
        );
        if (rpcErr) throw new Error(rpcErr.message);
      }
      setSuccessMsg(
        `Verification documents for "${listing.title}" have been received and are awaiting review.`
      );
      await onUpdated();
    } catch (err: any) {
      setError(err?.message || "Unable to submit verification documents.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Property Verification: ${listing.title}`}
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Ownership Verification Status
            </p>
            <p className="text-xs text-gray-600 mt-0.5">
              Applies only to <strong>{listing.title}</strong>
            </p>
          </div>
          <Badge variant={statusInfo.variant} size="sm">
            {statusInfo.label}
          </Badge>
        </div>

        {listing.ownership_verification_feedback &&
          (status === "rejected" || status === "changes_requested") && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600" />
              <div>
                <p className="font-bold">Reviewer Feedback</p>
                <p className="mt-0.5">{listing.ownership_verification_feedback}</p>
              </div>
            </div>
          )}

        {status === "pending_verification" && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <Clock size={15} className="shrink-0 mt-0.5 text-amber-600" />
            <span>
              Your documents have been received and are awaiting review by an authorised LodgeHere
              administrator.
            </span>
          </div>
        )}

        <div className="p-3 rounded-xl bg-gray-900 text-white text-xs flex items-start gap-2.5">
          <Lock size={15} className="text-brand-orange shrink-0 mt-0.5" />
          <span>
            Documents are stored in a private bucket accessible only to you and authorised
            reviewers. They are never displayed on public listings.
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="space-y-3">
          {slots.map((slot) => {
            const slotDocs = docs.filter((d) => d.document_type === slot.type);
            const isUploading = uploadingType === slot.type;

            return (
              <div
                key={slot.type}
                className="p-3.5 rounded-xl border border-gray-200 bg-white space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-brand-charcoal">
                      {slot.title}{" "}
                      {slot.required ? (
                        <span className="text-red-500">*</span>
                      ) : (
                        <span className="text-gray-400 font-normal">(Optional)</span>
                      )}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">{slot.description}</p>
                  </div>
                </div>

                {slotDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck2 size={14} className="text-emerald-600 shrink-0" />
                      <span className="truncate font-medium text-brand-charcoal">
                        {doc.file_name || "Uploaded document"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-semibold uppercase text-gray-500">
                        {doc.status || "pending"}
                      </span>
                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-orange cursor-pointer hover:underline">
                        <RefreshCw size={11} />
                        <span>Replace</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          disabled={isUploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0] || null;
                            handleUploadOrReplace(slot.type, f, doc);
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ))}

                {slotDocs.length === 0 && (
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:border-brand-orange text-xs font-semibold text-brand-charcoal cursor-pointer bg-gray-50">
                    {isUploading ? (
                      <>
                        <Loader2 size={13} className="animate-spin text-brand-orange" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={13} className="text-brand-orange" />
                        <span>Upload PDF or Image</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      disabled={isUploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        handleUploadOrReplace(slot.type, f);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          {status !== "verified" && (
            <Button
              variant="primary"
              size="sm"
              disabled={submitting || !hasId || !hasAuthority}
              onClick={handleSubmitForReview}
            >
              {submitting ? "Submitting..." : "Submit for Verification"}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
