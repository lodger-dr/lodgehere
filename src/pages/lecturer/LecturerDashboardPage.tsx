import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useSchool } from "../../context/SchoolContext";
import { useListings } from "../../hooks/useListings";
import { useSavedListings } from "../../hooks/useSavedListings";
import { useEnquiries } from "../../hooks/useEnquiries";
import { Listing } from "../../types/models";
import { ListingCard } from "../../components/listing/ListingCard";
import { ListingDetailModal } from "../../components/listing/ListingDetailModal";
import { SchoolSelectorModal } from "../../components/student/SchoolSelectorModal";
import { ReportModal } from "../../components/listing/ReportModal";
import { EmptyState } from "../../components/common/EmptyState";
import { Badge } from "../../components/common/Badge";
import {
  BookOpen,
  Bookmark,
  GraduationCap,
  MapPin,
  MessageSquareText,
  ChevronRight,
  Building2
} from "lucide-react";

type LecturerTab = "housing" | "saved" | "enquiries";

export const LecturerDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { selectedSchool } = useSchool();
  const { allListings, discoveryListings, recordView } = useListings();
  const { isSaved, toggleSave, userSavedListings } = useSavedListings(allListings);
  const { userEnquiries, recordContactIntent } = useEnquiries(allListings);

  const [activeTab, setActiveTab] = useState<LecturerTab>("housing");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [schoolModalOpen, setSchoolModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const handleOpenListing = (listing: Listing) => {
    setSelectedListing(listing);
    recordView(listing.id);
    setDetailModalOpen(true);
  };

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full p-4 sm:p-6 pb-16 space-y-6">
      {/* Lecturer Welcome Header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-brand-orange-light text-brand-orange flex items-center justify-center shrink-0">
            <BookOpen size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-extrabold text-brand-charcoal tracking-tight">
                {user?.full_name || "Lecturer Portal"}
              </h1>
              <Badge variant="brand" size="sm">
                LECTURER
              </Badge>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Discover approved off-campus accommodation and staff quarters near your institution.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSchoolModalOpen(true)}
          className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/80 text-left transition-colors shrink-0"
        >
          <GraduationCap size={18} className="text-brand-orange shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Institution
            </span>
            <span className="block text-xs font-bold text-brand-charcoal truncate">
              {selectedSchool?.short_name || "Select Campus"}
            </span>
          </div>
          <ChevronRight size={14} className="text-gray-400" />
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("housing")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
            activeTab === "housing"
              ? "bg-brand-charcoal text-white"
              : "text-gray-600 hover:text-brand-charcoal"
          }`}
        >
          <Building2 size={14} />
          <span>Nearby Accommodation ({discoveryListings.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("saved")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
            activeTab === "saved"
              ? "bg-brand-charcoal text-white"
              : "text-gray-600 hover:text-brand-charcoal"
          }`}
        >
          <Bookmark size={14} />
          <span>Saved ({userSavedListings.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("enquiries")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
            activeTab === "enquiries"
              ? "bg-brand-charcoal text-white"
              : "text-gray-600 hover:text-brand-charcoal"
          }`}
        >
          <MessageSquareText size={14} />
          <span>Enquiries ({userEnquiries.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "housing" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-500 px-1">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-brand-orange" />
              Showing approved listings near{" "}
              <strong className="text-brand-charcoal">
                {selectedSchool?.name || "your campus"}
              </strong>
            </span>
          </div>

          {discoveryListings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8">
              <EmptyState
                title="No approved lodges available yet"
                description={`There are currently no published listings around ${
                  selectedSchool?.short_name || "this campus"
                }. Check back soon or switch campus above.`}
                actionLabel="Change Institution"
                onAction={() => setSchoolModalOpen(true)}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {discoveryListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isSaved={isSaved(listing.id)}
                  onToggleSave={() => toggleSave(listing.id)}
                  onClick={() => handleOpenListing(listing)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "saved" && (
        <div className="space-y-4">
          {userSavedListings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8">
              <EmptyState
                title="No saved properties"
                description="Bookmark accommodation options from Nearby Accommodation to compare them here."
                actionLabel="Browse Nearby"
                onAction={() => setActiveTab("housing")}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {userSavedListings.map((saved) => (
                <ListingCard
                  key={saved.id}
                  listing={saved.listing}
                  isSaved={true}
                  onToggleSave={() => toggleSave(saved.listing.id)}
                  onClick={() => handleOpenListing(saved.listing)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "enquiries" && (
        <div className="space-y-3">
          {userEnquiries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8">
              <EmptyState
                title="No enquiries yet"
                description="When you contact a landlord via phone or WhatsApp, your enquiry history will appear here."
                actionLabel="Explore Accommodation"
                onAction={() => setActiveTab("housing")}
              />
            </div>
          ) : (
            userEnquiries.map((enquiry) => (
              <div
                key={enquiry.id}
                className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center justify-between gap-4 shadow-sm"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-brand-charcoal truncate">
                    {enquiry.listing?.title || "Accommodation Enquiry"}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Contacted via {enquiry.channel === "whatsapp" ? "WhatsApp" : "Phone"} on{" "}
                    {new Date(enquiry.created_at).toLocaleDateString()}
                  </p>
                </div>
                {enquiry.listing && (
                  <button
                    type="button"
                    onClick={() => handleOpenListing(enquiry.listing!)}
                    className="text-xs font-bold text-brand-orange hover:underline shrink-0"
                  >
                    View Details
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Modals */}
      <ListingDetailModal
        listing={selectedListing}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        isSaved={selectedListing ? isSaved(selectedListing.id) : false}
        onToggleSave={() => selectedListing && toggleSave(selectedListing.id)}
        onContact={(listing, channel) => recordContactIntent(listing, channel)}
        onReport={() => {
          setDetailModalOpen(false);
          setReportModalOpen(true);
        }}
      />

      <SchoolSelectorModal
        isOpen={schoolModalOpen}
        onClose={() => setSchoolModalOpen(false)}
      />

      {selectedListing && (
        <ReportModal
          listing={selectedListing}
          isOpen={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
        />
      )}
    </div>
  );
};