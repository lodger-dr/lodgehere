import React, { useEffect, useState } from "react";
import { useAuth, NotificationStatus } from "../../context/AuthContext";
import { useListings } from "../../hooks/useListings";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import {
  Listing,
  ListingStatus,
  AvailabilityStatus,
  LandlordRelationship,
  OwnershipVerificationStatus,
  PropertyVerificationStatus,
  AdminNotificationRecord
} from "../../types/models";
import { LandlordOnboardingFlow } from "../../components/onboarding/LandlordOnboardingFlow";
import { PropertyVerificationModal } from "../../components/landlord/PropertyVerificationModal";
import { KycReminderBanner } from "../../components/landlord/KycReminderBanner";
import { KycGateModal } from "../../components/landlord/KycGateModal";
import { useLandlordKyc } from "../../hooks/useLandlordKyc";
import { LandlordBottomNav, LandlordNavTab } from "../../components/layout/LandlordBottomNav";
import { Wordmark } from "../../components/common/Wordmark";
import { Modal } from "../../components/common/Modal";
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
  MessageSquare,
  CheckCircle2,
  Clock,
  ShieldCheck,
  LogOut,
  Settings,
  ArrowRight
} from "lucide-react";
import { formatPrice } from "../../lib/mapUtils";

interface LandlordEnquiryRow {
  id: string;
  listing_id: string;
  listing_title: string;
  channel: "phone" | "whatsapp";
  created_at: string;
}

interface LandlordDashboardPageProps {
  onNavigateVerify?: () => void;
}

export const LandlordDashboardPage: React.FC<LandlordDashboardPageProps> = ({
  onNavigateVerify
}) => {
  const { user, updateLandlordProfile, logout } = useAuth();
  const { allListings, refreshListings, addListing, updateListing, updateAvailability } =
    useListings();
  const {
    kycStatus,
    latestSubmission,
    shouldShowKycBanner,
    dismissBanner
  } = useLandlordKyc();

  const landlordId = user?.landlordProfile?.id || user?.id || "";
  const myListings = allListings.filter(
    (l) =>
      (Boolean(landlordId) && l.landlord_id === landlordId) ||
      Boolean(user?.id && l.landlord?.user_id === user?.id)
  );

  const [activeTab, setActiveTab] = useState<LandlordNavTab>("overview");
  const [activeFilterTab, setActiveFilterTab] = useState<
    "all" | "draft" | "pending_review" | "published" | "rejected" | "paused"
  >("all");

  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("lh_landlord_just_onboarded") === "true";
    } catch {
      return false;
    }
  });
  const dismissWelcome = () => {
    setShowWelcome(false);
    try {
      sessionStorage.removeItem("lh_landlord_just_onboarded");
    } catch {
      // ignore
    }
  };
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [propertyFlowOpen, setPropertyFlowOpen] = useState(false);
  const [flowTargetListing, setFlowTargetListing] = useState<Listing | null>(null);
  const [verifyingListing, setVerifyingListing] = useState<Listing | null>(null);
  const [kycGateOpen, setKycGateOpen] = useState(false);

  const isKycApproved = kycStatus === "approved";

  const goToKycVerify = () => {
    if (onNavigateVerify) {
      onNavigateVerify();
    } else {
      window.history.pushState({}, "", "/app/landlord/verify");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const handleAttemptAddProperty = (targetListing: Listing | null = null) => {
    if (!isKycApproved) {
      setKycGateOpen(true);
      return;
    }
    setFlowTargetListing(targetListing);
    setPropertyFlowOpen(true);
  };

  const [enquiries, setEnquiries] = useState<LandlordEnquiryRow[]>([]);
  const [landlordNotifications, setLandlordNotifications] = useState<AdminNotificationRecord[]>([]);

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

  const totalListings = myListings.length;
  const draftCount = myListings.filter((l) => l.status === "draft").length;
  const pendingCount = myListings.filter((l) => l.status === "pending_review").length;
  const publishedCount = myListings.filter((l) => l.status === "published").length;
  const rejectedCount = myListings.filter((l) => l.status === "rejected").length;
  const pausedCount = myListings.filter((l) => l.status === "paused").length;
  const unverifiedCount = myListings.filter(
    (l) => (l.ownership_verification_status || "not_submitted") === "not_submitted"
  ).length;
  const totalViews = myListings.reduce((sum, l) => sum + (l.views_count || 0), 0);
  const totalContacts = myListings.reduce((sum, l) => sum + (l.contact_clicks_count || 0), 0);
  const unreadNotifCount = landlordNotifications.filter((n) => !n.is_read).length;

  const filteredListings = myListings.filter((l) => {
    if (activeFilterTab === "all") return true;
    return l.status === activeFilterTab;
  });

  const handleOpenNotifications = async () => {
    setNotificationsOpen(true);
    if (isSupabaseConfigured() && user?.id && unreadNotifCount > 0) {
      await (supabase.from("notifications") as any)
        .update({ is_read: true })
        .eq("user_id", user.id)
        .eq("is_read", false);
      setLandlordNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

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

  if (propertyFlowOpen) {
    return (
      <LandlordOnboardingFlow
        mode="property"
        initialListing={flowTargetListing}
        initialStep={flowTargetListing?.status === "rejected" ? "review" : undefined}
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
          setActiveTab("properties");
        }}
      />
    );
  }
  const renderStatusFilterPills = () => (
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
  );
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Wordmark size="sm" />
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-orange-50 text-brand-orange border border-orange-200/60">
              Landlord
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenNotifications}
            aria-label="Notifications"
            className="relative p-2 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/80 text-brand-charcoal transition-colors"
          >
            <Bell size={18} />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[9px] font-bold min-w-[16px] h-[16px] px-1 rounded-full flex items-center justify-center border-2 border-white">
                {unreadNotifCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full p-4 pb-28 space-y-5">
        {activeTab === "overview" && (
          <div className="space-y-4">
            {showWelcome && (
              <div className="p-6 bg-white border-2 border-brand-orange/30 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={24} />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg sm:text-xl font-extrabold text-brand-charcoal tracking-tight">
                      Welcome to LodgeHere!
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      Your landlord account is ready. You can add your property listings whenever
                      you&apos;re ready.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                  <Button
                    variant="primary"
                    size="md"
                    icon={<Plus size={16} />}
                    onClick={() => {
                      dismissWelcome();
                      handleAttemptAddProperty(null);
                    }}
                    className="sm:flex-1 justify-center"
                  >
                    Add Your First Property
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={dismissWelcome}
                    className="sm:flex-1 justify-center"
                  >
                    I&apos;ll Do This Later
                  </Button>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
                  Welcome, {user?.full_name?.split(" ")[0] || "Landlord"}
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">
                  Overview of your properties, reviews, and student enquiries.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={15} />}
                onClick={() => handleAttemptAddProperty(null)}
              >
                Add Property
              </Button>
            </div>

            {shouldShowKycBanner && (
              <KycReminderBanner
                kycStatus={kycStatus}
                rejectionReason={
                  user?.landlordProfile?.kyc_rejection_reason ||
                  latestSubmission?.rejection_reason
                }
                onVerifyClick={goToKycVerify}
                onDismiss={dismissBanner}
              />
            )}

            {kycStatus === "pending_review" && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                <Clock size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Your verification is under review.</p>
                  <p className="text-amber-800 mt-0.5">
                    You can explore your dashboard while we review your identity details. Property
                    listing will unlock as soon as your verification is approved.
                  </p>
                </div>
              </div>
            )}

            {kycStatus === "approved" && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs sm:text-sm text-emerald-950">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                  <span className="font-semibold">
                    Your account is verified. You&apos;re ready to list your properties.
                  </span>
                </div>
                {totalListings === 0 && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleAttemptAddProperty(null)}
                    className="shrink-0"
                  >
                    Add Your First Property
                  </Button>
                )}
              </div>
            )}

            {kycStatus === "approved" && totalListings === 0 && (
              <EmptyState
                icon={<Building2 size={28} />}
                title="Add Your First Property"
                description="Your identity is verified! Create your first student accommodation listing to submit it for property verification."
                actionLabel="Add Property"
                onAction={() => handleAttemptAddProperty(null)}
              />
            )}

            {totalListings === 0 ? (
              <div className="p-6 sm:p-8 bg-white border border-gray-200 rounded-2xl shadow-sm text-center space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-orange-50 text-brand-orange flex items-center justify-center mx-auto">
                  <Building2 size={28} />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-lg sm:text-xl font-extrabold text-brand-charcoal tracking-tight">
                    Your property portfolio starts here.
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    You haven&apos;t added any properties yet. When you&apos;re ready, you can list
                    your properties on LodgeHere and make them discoverable to students.
                  </p>
                </div>

                <div className="pt-1">
                  <Button
                    variant="primary"
                    size="md"
                    icon={<Plus size={16} />}
                    onClick={() => {
                      dismissWelcome();
                      handleAttemptAddProperty(null);
                    }}
                  >
                    Add Your First Property
                  </Button>
                </div>

                <div className="pt-4 border-t border-gray-100 max-w-sm mx-auto space-y-2 text-left">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    <span>Your account is active.</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    <span>You can manage multiple properties from one account.</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    <span>You can add properties at any time.</span>
                  </div>
                </div>
              </div>
            ) : (
              <>
            {pendingCount > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <Clock size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <span>
                  You have <strong>{pendingCount}</strong>{" "}
                  {pendingCount === 1 ? "property" : "properties"} in{" "}
                  <strong>Pending Review</strong>. Pending properties remain hidden from students
                  until approved.
                </span>
              </div>
            )}

            {renderStatusFilterPills()}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                  Approved
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-xl font-extrabold text-emerald-700">{publishedCount}</span>
                  <span className="text-xs text-gray-400">/ {totalListings}</span>
                </div>
              </div>

              <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                  Pending Review
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-xl font-extrabold text-amber-600">{pendingCount}</span>
                  <span className="text-xs text-gray-400">in queue</span>
                </div>
              </div>

              <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                  Student Views
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-xl font-extrabold text-brand-charcoal">{totalViews}</span>
                  <TrendingUp size={13} className="text-emerald-500" />
                </div>
              </div>

              <div className="p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                  Contact Taps
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-xl font-extrabold text-brand-orange">{totalContacts}</span>
                  <PhoneCall size={12} className="text-brand-orange" />
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border border-gray-200 rounded-xl space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-brand-charcoal">Property Status Breakdown</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("properties")}
                  className="text-xs font-semibold text-brand-orange hover:underline inline-flex items-center gap-1"
                >
                  <span>View all</span>
                  <ArrowRight size={12} />
                </button>
              </div>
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

            {unverifiedCount > 0 && (
              <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck size={18} className="text-brand-orange shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-brand-charcoal">
                      {unverifiedCount}{" "}
                      {unverifiedCount === 1 ? "property needs" : "properties need"} ownership
                      verification
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Upload identification and ownership documents in My Properties so your
                      approved listings can go live to students.
                    </p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveTab("properties")}
                  className="shrink-0"
                >
                  Open
                </Button>
              </div>
            )}

            {activeFilterTab !== "all" && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-brand-charcoal capitalize">
                    {activeFilterTab.replace("_", " ")} Properties ({filteredListings.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("properties")}
                    className="text-xs font-semibold text-brand-orange hover:underline"
                  >
                    Open in My Properties
                  </button>
                </div>
                {filteredListings.length === 0 ? (
                  <p className="text-xs text-gray-500 bg-white border border-gray-200 rounded-xl p-4 text-center">
                    No properties in this status.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {filteredListings.map((l) => (
                      <div
                        key={l.id}
                        className="p-3 bg-white border border-gray-200 rounded-xl flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-brand-charcoal truncate">{l.title || "Untitled Property"}</p>
                          <p className="text-[11px] text-gray-500 truncate">{l.address || "Address not set"}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("properties")}
                          className="text-xs font-semibold text-brand-orange shrink-0 hover:underline"
                        >
                          Manage
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
              </>
            )}
          </div>
        )}

        {activeTab === "enquiries" && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
                Student Enquiries
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                Track students who tapped Call or WhatsApp on your listings.
              </p>
            </div>

            {enquiries.length === 0 ? (
              <EmptyState
                icon={<MessageSquare size={26} />}
                title="No student enquiries yet"
                description="When students tap Call or WhatsApp on your approved properties, their enquiries will appear here."
              />
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100 shadow-sm">
                {enquiries.map((eq) => (
                  <div key={eq.id} className="p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-brand-charcoal">{eq.listing_title}</p>
                      <p className="text-xs text-gray-500">
                        Student contacted via{" "}
                        <span className="capitalize font-semibold">{eq.channel}</span>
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
        {activeTab === "properties" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-extrabold text-brand-charcoal tracking-tight">
                  My Properties
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">
                  Each property has its own listing, photos, verification, and approval status.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={15} />}
                onClick={() => {
                  handleAttemptAddProperty(null);
                }}
                className="shrink-0"
              >
                Add Property
              </Button>
            </div>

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
                title={
                  totalListings === 0
                    ? "Your property portfolio starts here."
                    : "No properties in this category"
                }
                description={
                  totalListings === 0
                    ? "You haven't added any properties yet. When you're ready, you can list your properties on LodgeHere and make them discoverable to students."
                    : "No properties match this filter. Try another status or add a new property."
                }
                actionLabel={totalListings === 0 ? "Add Your First Property" : "Add Property"}
                onAction={() => {
                  dismissWelcome();
                  handleAttemptAddProperty(null);
                }}
              />
            ) : (
              <div className="space-y-3">
                {filteredListings.map((listing) => {
                  const statusConfig: Partial<
                    Record<
                      ListingStatus,
                      {
                        label: string;
                        variant:
                          | "available"
                          | "unavailable"
                          | "pending"
                          | "brand"
                          | "charcoal"
                          | "neutral";
                      }
                    >
                  > = {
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
                            <span className="text-[10px] font-semibold text-gray-500">
                              Property Verification:
                            </span>
                            {(() => {
                              const pvStatus: PropertyVerificationStatus =
                                listing.verification_status || "draft";
                              const pvMap: Record<
                                PropertyVerificationStatus,
                                {
                                  label: string;
                                  variant:
                                    | "available"
                                    | "pending"
                                    | "unavailable"
                                    | "neutral"
                                    | "brand";
                                }
                              > = {
                                draft: { label: "Draft", variant: "neutral" },
                                pending_verification: { label: "Pending Verification", variant: "pending" },
                                under_review: { label: "Under Review", variant: "pending" },
                                verified: { label: "Verified", variant: "available" },
                                rejected: { label: "Rejected", variant: "unavailable" },
                                resubmission_required: { label: "Resubmission Required", variant: "brand" }
                              };
                              const pvInfo = pvMap[pvStatus] || pvMap.draft;
                              return (
                                <Badge variant={pvInfo.variant} size="sm">
                                  {pvInfo.label}
                                </Badge>
                              );
                            })()}
                            <span className="text-[10px] font-semibold text-gray-500 ml-1">
                              Ownership:
                            </span>
                            {(() => {
                              const vStatus: OwnershipVerificationStatus =
                                listing.ownership_verification_status || "not_submitted";
                              const vMap: Record<
                                OwnershipVerificationStatus,
                                {
                                  label: string;
                                  variant:
                                    | "available"
                                    | "pending"
                                    | "unavailable"
                                    | "neutral"
                                    | "brand";
                                }
                              > = {
                                not_submitted: { label: "Not Submitted", variant: "neutral" },
                                pending_verification: {
                                  label: "Pending Verification",
                                  variant: "pending"
                                },
                                verified: { label: "Verified", variant: "available" },
                                rejected: {
                                  label: "Verification Rejected",
                                  variant: "unavailable"
                                },
                                changes_requested: { label: "Changes Requested", variant: "brand" }
                              };
                              const vInfo = vMap[vStatus];
                              return (
                                <Badge variant={vInfo.variant} size="sm">
                                  {vInfo.label}
                                </Badge>
                              );
                            })()}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-gray-100 mt-1.5">
                            <span className="text-sm font-extrabold text-brand-orange">
                              {listing.price_amount > 0
                                ? `${formatPrice(listing.price_amount)} / ${listing.price_period.replace(
                                    "per_",
                                    ""
                                  )}`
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
                              {listing.rejection_reason ||
                                "Please review and update your listing details."}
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
        {activeTab === "profile" && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-extrabold text-brand-charcoal truncate">
                    {user?.full_name || "Landlord"}
                  </h1>
                  <Badge variant="brand" size="sm">
                    {user?.landlordProfile?.relationship_type === "agent" ? "MANAGER" : "OWNER"}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                {user?.landlordProfile?.business_name && (
                  <p className="text-xs font-semibold text-gray-700 mt-1">
                    {user.landlordProfile.business_name}
                  </p>
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <Settings size={16} className="text-brand-orange" />
                <h2 className="text-base font-bold text-brand-charcoal">Settings</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-brand-charcoal mb-1">
                    Full Name
                  </label>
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
                  <label className="block text-xs font-bold text-brand-charcoal mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-charcoal mb-1">
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={profileWhatsapp}
                    onChange={(e) => setProfileWhatsapp(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-charcoal mb-1">
                    Relationship
                  </label>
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
                    <CheckCircle2 size={14} /> Settings saved
                  </span>
                ) : (
                  <span className="text-xs text-gray-400">
                    Updates apply to your landlord account
                  </span>
                )}
                <Button type="submit" variant="primary" size="sm">
                  Save Changes
                </Button>
              </div>
            </form>

            <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center justify-between gap-3 shadow-sm">
              <div>
                <p className="text-sm font-bold text-brand-charcoal">Browser Notifications</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Status:{" "}
                  <strong className="capitalize">{user?.notification_status || "default"}</strong>
                </p>
              </div>
              {user?.notification_status !== "granted" && (
                <Button variant="secondary" size="sm" onClick={handleEnableBrowserNotifications}>
                  Enable
                </Button>
              )}
            </div>

            <button
              type="button"
              onClick={logout}
              className="w-full py-3 px-4 rounded-xl bg-white border border-gray-200 hover:bg-red-50 hover:border-red-200 text-red-600 font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </main>
      <KycGateModal
        isOpen={kycGateOpen}
        onClose={() => setKycGateOpen(false)}
        kycStatus={kycStatus}
        rejectionReason={
          user?.landlordProfile?.kyc_rejection_reason || latestSubmission?.rejection_reason
        }
        onCompleteVerification={goToKycVerify}
      />

      <LandlordBottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        enquiriesCount={enquiries.length}
        propertiesCount={totalListings}
      />

      <Modal
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        title="Notifications"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-brand-charcoal">Browser Alerts</p>
              <p className="text-[11px] text-gray-500">
                Status:{" "}
                <strong className="capitalize">{user?.notification_status || "default"}</strong>
              </p>
            </div>
            {user?.notification_status !== "granted" && (
              <Button variant="primary" size="sm" onClick={handleEnableBrowserNotifications}>
                Enable Notifications
              </Button>
            )}
          </div>

          <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
            {landlordNotifications.length > 0 ? (
              landlordNotifications.map((n) => (
                <div key={n.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-brand-charcoal">{n.title}</p>
                    <p className="text-gray-600 mt-0.5">{n.message}</p>
                  </div>
                  <span className="text-gray-400 shrink-0">
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : myListings.length > 0 ? (
              myListings.map((l) => (
                <div key={l.id} className="py-3 flex items-center justify-between gap-3 text-xs">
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
            ) : (
              <p className="py-6 text-center text-xs text-gray-500">No notifications yet.</p>
            )}
          </div>
        </div>
      </Modal>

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
