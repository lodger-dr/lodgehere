import React, { useEffect, useState } from "react";
import { useAuth, NotificationStatus } from "../../context/AuthContext";
import { useListings } from "../../hooks/useListings";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import { Listing, ListingStatus, AvailabilityStatus, LandlordRelationship, OwnershipVerificationStatus, AdminNotificationRecord } from "../../types/models";
import { PropertyVerificationModal } from "../../components/landlord/PropertyVerificationModal";
import { LandlordOnboardingFlow } from "../../components/onboarding/LandlordOnboardingFlow";
import { Badge } from "../../components/common/Badge";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import {
  Building2,
  Plus,
  Eye,
  PhoneCall,
  PauseCircle,
  PlayCircle,
  Edit,
  AlertTriangle,
  TrendingUp,
  MapPin,
  Bell,
  UserCog,
  MessageSquare,
  LayoutGrid,
  CheckCircle2,
  Clock,
  ShieldCheck
} from "lucide-react";
import { formatPrice } from "../../lib/mapUtils";

type DashboardSection = "overview" | "properties" | "enquiries" | "notifications" | "settings";

interface LandlordEnquiryRow {
  id: string;
  listing_id: string;
  listing_title: string;
  channel: "phone" | "whatsapp";
  created_at: string;
}

export const LandlordDashboardPage: React.FC = () => {
  const { user, updateLandlordProfile } = useAuth();
  const { allListings, refreshListings, addListing, updateListing, updateAvailability } = useListings();

  const landlordId = user?.landlordProfile?.id || user?.id || "";
  const myListings = allListings.filter(
    (l) =>
      (Boolean(landlordId) && l.landlord_id === landlordId) ||
      Boolean(user?.id && l.landlord?.user_id === user?.id)
  );

  const [section, setSection] = useState<DashboardSection>("properties");
  const [activeFilterTab, setActiveFilterTab] = useState<
    "all" | "draft" | "pending_review" | "published" | "rejected" | "paused"
  >("all");

  // Property creation / resume / edit flow state (no account re-onboarding!)
  const [propertyFlowOpen, setPropertyFlowOpen] = useState(false);
  const [flowTargetListing, setFlowTargetListing] = useState<Listing | null>(null);

  // Verification modal state
  const [verifyingListing, setVerifyingListing] = useState<Listing | null>(null);

  // Enquiries & notifications state
  const [enquiries, setEnquiries] = useState<LandlordEnquiryRow[]>([]);
  const [landlordNotifications, setLandlordNotifications] = useState<AdminNotificationRecord[]>([]);

  // Settings form state
  const [profileName, setProfileName] = useState(user?.full_name || "");
  const [profilePhone, setProfilePhone] = useState(
    user?.landlordProfile?.phone || user?.phone || ""
  );
  const [profileWhatsapp, setProfileWhatsapp] = useState(
    user?.landlordProfile?.whatsapp_number || ""
  );
  const [profileRel, setProfileRel] = useState<LandlordRelationship>(
    user?.landlordProfile?.relationship_type || "owner"
  );
  const [profileBusiness, setProfileBusiness] = useState(
    user?.landlordProfile?.business_name || ""
  );
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.full_name || "");
      setProfilePhone(user.landlordProfile?.phone || user.phone || "");
      setProfileWhatsapp(user.landlordProfile?.whatsapp_number || "");
      setProfileRel(user.landlordProfile?.relationship_type || "owner");
      setProfileBusiness(user.landlordProfile?.business_name || "");
    }
  }, [user]);

  useEffect(() => {
    const fetchEnquiries = async () => {
      if (!isSupabaseConfigured() || myListings.length === 0) return;
      const listingIds = myListings.map((l) => l.id);
      const { data } = await (supabase.from("enquiries") as any)
        .select("id, listing_id, channel, created_at")
        .in("listing_id", listingIds)
        .order("created_at", { ascending: false })
        .limit(50);

      if (data) {
        const titleMap = new Map(myListings.map((l) => [l.id, l.title]));
        setEnquiries(
          data.map((e: any) => ({
            id: e.id,
            listing_id: e.listing_id,
            listing_title: titleMap.get(e.listing_id) || "Property",
            channel: e.channel,
            created_at: e.created_at
          }))
        );
      }
    };
    fetchEnquiries();
  }, [myListings.length]);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!isSupabaseConfigured() || !user?.id) return;
      const { data } = await (supabase.from("notifications") as any)
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (data) {
        setLandlordNotifications(data as AdminNotificationRecord[]);
      }
    };
    fetchNotifications();
  }, [user?.id, myListings.length]);

  // Computed metrics
  const totalListings = myListings.length;
  const draftCount = myListings.filter((l) => l.status === "draft").length;
  const pendingCount = myListings.filter((l) => l.status === "pending_review").length;
  const publishedCount = myListings.filter((l) => l.status === "published").length;
  const rejectedCount = myListings.filter((l) => l.status === "rejected").length;
  const pausedCount = myListings.filter((l) => l.status === "paused").length;
  const totalViews = myListings.reduce((sum, l) => sum + (l.views_count || 0), 0);
  const totalContacts = myListings.reduce((sum, l) => sum + (l.contact_clicks_count || 0), 0);

  const filteredListings = myListings.filter((l) => {
    if (activeFilterTab === "all") return true;
    return l.status === activeFilterTab;
  });

  const handleToggleAvailability = (listing: Listing) => {
    const nextAvailability: AvailabilityStatus =
      listing.availability === "available" ? "unavailable" : "available";
    updateAvailability(listing.id, nextAvailability);
  };

  const handleTogglePause = (listing: Listing) => {
    const nextStatus: ListingStatus = listing.status === "paused" ? "published" : "paused";
    updateListing(listing.id, { status: nextStatus });
  };

  const handleEnableBrowserNotifications = async () => {
    let status: NotificationStatus = "dismissed";
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        const perm = await window.Notification.requestPermission();
        if (perm === "granted") status = "granted";
        else if (perm === "denied") status = "denied";
      } catch {
        status = "dismissed";
      }
    }
    await updateLandlordProfile({ notification_status: status });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateLandlordProfile({
      full_name: profileName,
      phone: profilePhone,
      whatsapp_number: profileWhatsapp || profilePhone,
      relationship_type: profileRel,
      business_name: profileBusiness || null
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
  };

  // Property creation / resume flow (does NOT repeat Google auth or profile onboarding)
  if (propertyFlowOpen) {
    return (
      <LandlordOnboardingFlow
        mode="property"
        initialListing={flowTargetListing}
        initialStep={
          flowTargetListing?.status === "rejected" ? "review" : undefined
        }
        myListings={myListings}
        addListing={addListing}
        updateListing={updateListing}
        onExitToDashboard={() => {
          setPropertyFlowOpen(false);
          setFlowTargetListing(null);
        }}
        onComplete={() => {
          setPropertyFlowOpen(false);
          setFlowTargetListing(null);
          setSection("properties");
        }}
      />
    );
  }

  return (
    <div className="flex-1 max-w-3xl mx-auto w-full p-4 pb-24 overflow-y-auto space-y-5">
      {/* Header */}
      <header className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-brand-charcoal tracking-tight">
              Landlord Dashboard
            </h1>
            <Badge variant="brand" size="sm">
              {user?.landlordProfile?.relationship_type === "agent" ? "MANAGER" : "OWNER"}
            </Badge>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage your properties independently, track review statuses, and respond to enquiries.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => {
            setFlowTargetListing(null);
            setPropertyFlowOpen(true);
          }}
          className="shrink-0"
        >
          Add Property
        </Button>
      </header>

      {/* Pending Review Notice */}
      {pendingCount > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
          <Clock size={16} className="text-amber-600 shrink-0 mt-0.5" />
          <span>
            You have <strong>{pendingCount}</strong>{" "}
            {pendingCount === 1 ? "property" : "properties"} in <strong>Pending Review</strong>.
            Pending properties remain hidden from students until approved.
          </span>
        </div>
      )}

      {/* Section Navigation */}
      <nav
        className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl overflow-x-auto"
        aria-label="Landlord dashboard sections"
      >
        {(
          [
            { id: "properties", label: "My Properties", icon: <Building2 size={14} /> },
            { id: "overview", label: "Overview", icon: <LayoutGrid size={14} /> },
            { id: "enquiries", label: `Enquiries (${enquiries.length})`, icon: <MessageSquare size={14} /> },
            { id: "notifications", label: "Notifications", icon: <Bell size={14} /> },
            { id: "settings", label: "Profile & Settings", icon: <UserCog size={14} /> }
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              section === item.id
                ? "bg-white text-brand-charcoal shadow-sm"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* OVERVIEW SECTION */}
      {section === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                Approved
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-xl font-extrabold text-emerald-700">{publishedCount}</span>
                <span className="text-xs text-gray-400">/ {totalListings}</span>
              </div>
            </div>

            <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                Pending Review
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-xl font-extrabold text-amber-600">{pendingCount}</span>
                <span className="text-xs text-gray-400">in queue</span>
              </div>
            </div>

            <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                Student Views
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-xl font-extrabold text-brand-charcoal">{totalViews}</span>
                <TrendingUp size={13} className="text-emerald-500" />
              </div>
            </div>

            <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                Contact Taps
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-xl font-extrabold text-brand-orange">{totalContacts}</span>
                <PhoneCall size={12} className="text-brand-orange" />
              </div>
            </div>
          </div>

          <div className="p-4 bg-white border border-gray-200 rounded-xl space-y-2">
            <h2 className="text-sm font-bold text-brand-charcoal">Status Breakdown</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-gray-50">
                <p className="text-gray-500">Drafts</p>
                <p className="text-base font-bold text-brand-charcoal">{draftCount}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-amber-50">
                <p className="text-amber-700">Pending</p>
                <p className="text-base font-bold text-amber-800">{pendingCount}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50">
                <p className="text-emerald-700">Approved</p>
                <p className="text-base font-bold text-emerald-800">{publishedCount}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-red-50">
                <p className="text-red-700">Rejected</p>
                <p className="text-base font-bold text-red-800">{rejectedCount}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-gray-100">
                <p className="text-gray-600">Paused</p>
                <p className="text-base font-bold text-gray-800">{pausedCount}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MY PROPERTIES SECTION */}
      {section === "properties" && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl overflow-x-auto">
            {(
              [
                { id: "all", label: `All (${totalListings})` },
                { id: "draft", label: `Draft (${draftCount})` },
                { id: "pending_review", label: `Pending (${pendingCount})` },
                { id: "published", label: `Approved (${publishedCount})` },
                { id: "rejected", label: `Rejected (${rejectedCount})` },
                { id: "paused", label: `Paused (${pausedCount})` }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilterTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  activeFilterTab === tab.id
                    ? "bg-white text-brand-charcoal shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredListings.length === 0 ? (
            <EmptyState
              icon={<Building2 size={28} />}
              title="No properties in this category"
              description="Each physical property has its own listing and approval status. Add a property to get started."
              actionLabel="Add Property"
              onAction={() => {
                setFlowTargetListing(null);
                setPropertyFlowOpen(true);
              }}
            />
          ) : (
            <div className="space-y-3">
              {filteredListings.map((listing) => {
                const statusConfig: Partial<Record<
                  ListingStatus,
                  { label: string; variant: "available" | "unavailable" | "pending" | "brand" | "charcoal" | "neutral" }
                >> = {
                  draft: { label: "Draft", variant: "neutral" },
                  pending_review: { label: "Pending Review", variant: "pending" },
                  published: { label: "Approved", variant: "available" },
                  rejected: { label: "Rejected", variant: "unavailable" },
                  paused: { label: "Paused", variant: "neutral" },
                  archived: { label: "Archived", variant: "neutral" }
                };
                const st = statusConfig[listing.status] || {
                  label: listing.status,
                  variant: "neutral"
                };
                const coverUrl =
                  listing.photos?.[0]?.storage_path ||
                  "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=400&q=60";

                return (
                  <div
                    key={listing.id}
                    className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-sm flex flex-col gap-3"
                  >
                    <div className="flex gap-3">
                      <img
                        src={coverUrl}
                        alt={listing.title}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover shrink-0 bg-gray-100"
                      />

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-brand-charcoal truncate">
                              {listing.title || "Untitled Property"}
                            </h3>
                            <Badge variant={st.variant} size="sm">
                              {st.label}
                            </Badge>
                          </div>

                          <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                            <MapPin size={10} />
                            {listing.address || "Location not set yet"}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="text-[10px] font-semibold text-gray-500">Ownership:</span>
                          {(() => {
                            const vStatus: OwnershipVerificationStatus = listing.ownership_verification_status || "not_submitted";
                            const vMap: Record<OwnershipVerificationStatus, { label: string; variant: "available" | "pending" | "unavailable" | "neutral" | "brand" }> = {
                              not_submitted: { label: "Not Submitted", variant: "neutral" },
                              pending_verification: { label: "Pending Verification", variant: "pending" },
                              verified: { label: "Verified", variant: "available" },
                              rejected: { label: "Verification Rejected", variant: "unavailable" },
                              changes_requested: { label: "Changes Requested", variant: "brand" }
                            };
                            const vInfo = vMap[vStatus];
                            return <Badge variant={vInfo.variant} size="sm">{vInfo.label}</Badge>;
                          })()}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-gray-100 mt-1.5">
                          <span className="text-sm font-extrabold text-brand-orange">
                            {listing.price_amount > 0
                              ? `${formatPrice(listing.price_amount)} / ${listing.price_period.replace("per_", "")}`
                              : "Price not set"}
                          </span>

                          <div className="flex items-center gap-3 text-[11px] text-gray-500">
                            <span className="flex items-center gap-1">
                              <Eye size={12} /> {listing.views_count}
                            </span>
                            <span className="flex items-center gap-1">
                              <PhoneCall size={12} /> {listing.contact_clicks_count}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Next steps by status */}
                    {listing.status === "draft" && (
                      <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs flex items-center justify-between gap-2">
                        <span className="text-gray-700">
                          Draft not submitted yet. Continue setup to submit for review.
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setFlowTargetListing(listing);
                            setPropertyFlowOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-brand-orange text-white font-bold text-xs shrink-0 hover:bg-brand-orange-hover"
                        >
                          Resume Setup
                        </button>
                      </div>
                    )}

                    {listing.status === "rejected" && (
                      <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                          <span>
                            <strong>Rejected:</strong>{" "}
                            {listing.rejection_reason || "Please review and update your listing details."}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFlowTargetListing(listing);
                            setPropertyFlowOpen(true);
                          }}
                          className="px-2.5 py-1 rounded bg-red-600 text-white font-bold text-[11px] shrink-0"
                        >
                          Fix &amp; Resubmit
                        </button>
                      </div>
                    )}

                    {/* Independent per-property actions */}
                    {listing.status !== "draft" && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                        {listing.status === "published" ? (
                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(listing)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                              listing.availability === "available"
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-red-50 text-red-700 hover:bg-red-100"
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                listing.availability === "available"
                                  ? "bg-emerald-500"
                                  : "bg-red-500"
                              }`}
                            />
                            {listing.availability === "available" ? "Available" : "Full / Taken"}
                          </button>
                        ) : (
                          <span className="text-[11px] text-gray-500">
                            {listing.status === "pending_review"
                              ? "Awaiting admin approval"
                              : listing.status === "paused"
                              ? "Temporarily hidden from students"
                              : ""}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setVerifyingListing(listing)}
                            className="p-2 text-brand-charcoal hover:text-brand-orange hover:bg-orange-50/60 rounded-lg transition-colors text-xs font-semibold flex items-center gap-1"
                          >
                            <ShieldCheck size={13} />
                            <span>Verification</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFlowTargetListing(listing);
                              setPropertyFlowOpen(true);
                            }}
                            className="p-2 text-gray-600 hover:text-brand-charcoal hover:bg-gray-100 rounded-lg transition-colors text-xs font-semibold flex items-center gap-1"
                          >
                            <Edit size={13} />
                            <span>Edit</span>
                          </button>

                          {(listing.status === "published" || listing.status === "paused") && (
                            <button
                              type="button"
                              onClick={() => handleTogglePause(listing)}
                              className="p-2 text-gray-600 hover:text-brand-charcoal hover:bg-gray-100 rounded-lg transition-colors text-xs font-semibold flex items-center gap-1"
                            >
                              {listing.status === "paused" ? (
                                <>
                                  <PlayCircle size={13} className="text-emerald-600" />
                                  <span>Resume</span>
                                </>
                              ) : (
                                <>
                                  <PauseCircle size={13} className="text-amber-600" />
                                  <span>Pause</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ENQUIRIES SECTION */}
      {section === "enquiries" && (
        <div className="space-y-3">
          {enquiries.length === 0 ? (
            <EmptyState
              icon={<MessageSquare size={26} />}
              title="No student enquiries yet"
              description="When students tap Call or WhatsApp on your approved properties, their enquiries will appear here."
            />
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
              {enquiries.map((eq) => (
                <div key={eq.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-brand-charcoal">{eq.listing_title}</p>
                    <p className="text-xs text-gray-500">
                      Student contacted via <span className="capitalize font-semibold">{eq.channel}</span>
                    </p>
                  </div>
                  <span className="text-[11px] text-gray-400">
                    {new Date(eq.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* NOTIFICATIONS SECTION */}
      {section === "notifications" && (
        <div className="space-y-4">
          <div className="p-4 bg-white border border-gray-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-brand-charcoal">Browser Notifications</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Current status:{" "}
                <strong className="capitalize">{user?.notification_status || "default"}</strong>
              </p>
            </div>
            {user?.notification_status !== "granted" && (
              <Button variant="primary" size="sm" onClick={handleEnableBrowserNotifications}>
                Enable Notifications
              </Button>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
            {landlordNotifications.length > 0 ? (
              landlordNotifications.map((n) => (
                <div key={n.id} className="p-3.5 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-brand-charcoal">{n.title}</p>
                    <p className="text-gray-600 mt-0.5">{n.message}</p>
                  </div>
                  <span className="text-gray-400 shrink-0">
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : myListings.length === 0 ? (
              <p className="p-4 text-xs text-gray-500">No property updates yet.</p>
            ) : (
              myListings.map((l) => (
                <div key={l.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-brand-charcoal">{l.title}</p>
                    <p className="text-gray-500 mt-0.5">
                      Status: <strong className="capitalize">{l.status.replace("_", " ")}</strong>
                    </p>
                  </div>
                  <span className="text-gray-400">
                    {new Date(l.updated_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PROFILE & SETTINGS SECTION */}
      {section === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-gray-200 rounded-xl p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-brand-charcoal">Landlord Profile &amp; Settings</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-brand-charcoal mb-1">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-charcoal mb-1">Email</label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-charcoal mb-1">Phone Number</label>
              <input
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-charcoal mb-1">WhatsApp</label>
              <input
                type="tel"
                value={profileWhatsapp}
                onChange={(e) => setProfileWhatsapp(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-charcoal mb-1">Relationship</label>
              <select
                value={profileRel}
                onChange={(e) => setProfileRel(e.target.value as LandlordRelationship)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
              >
                <option value="owner">Property Owner</option>
                <option value="agent">Agent / Property Manager</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-charcoal mb-1">
                Business / Management Name
              </label>
              <input
                type="text"
                value={profileBusiness}
                onChange={(e) => setProfileBusiness(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            {settingsSaved ? (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 size={14} /> Profile saved
              </span>
            ) : (
              <span className="text-xs text-gray-400">Changes apply to your landlord account</span>
            )}
            <Button type="submit" variant="primary" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      )}
      <PropertyVerificationModal
        isOpen={Boolean(verifyingListing)}
        onClose={() => setVerifyingListing(null)}
        listing={myListings.find((l) => l.id === verifyingListing?.id) || verifyingListing}
        userId={user?.id || ""}
        landlordId={landlordId}
        relationshipType={user?.landlordProfile?.relationship_type || "owner"}
        onUpdated={refreshListings}
      />
    </div>
  );
};
