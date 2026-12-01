import React, { useMemo, useState, useEffect } from "react";
import { useAuth, NotificationStatus } from "../../context/AuthContext";
import { useSchool } from "../../context/SchoolContext";
import {
  AccommodationType,
  LandlordOnboardingStep,
  Listing,
  ListingPhoto,
  PropertyVerificationDocument
} from "../../types/models";
import { Wordmark } from "../common/Wordmark";
import { AMENITY_OPTIONS, ONBOARDING_STEP_META } from "./landlord/LandlordStepConstants";
import { StepProfile, ProfileFormValues } from "./landlord/StepProfile";
import { StepPropertyBasics } from "./landlord/StepPropertyBasics";
import { StepLocation, LocationFormValues } from "./landlord/StepLocation";
import { StepDetails, DetailsFormValues } from "./landlord/StepDetails";
import { StepPhotos } from "./landlord/StepPhotos";
import { StepVerification } from "./landlord/StepVerification";
import { StepReviewAndSubmit } from "./landlord/StepReviewAndSubmit";
import { StepNotifications } from "./landlord/StepNotifications";
import { ArrowLeft, LogOut } from "lucide-react";

interface LandlordOnboardingFlowProps {
  mode?: "onboarding" | "property";
  initialStep?: LandlordOnboardingStep;
  initialListing?: Listing | null;
  myListings: Listing[];
  addListing: (
    listing: Omit<Listing, "id" | "created_at" | "updated_at" | "views_count" | "contact_clicks_count">
  ) => Promise<Listing>;
  updateListing: (id: string, updates: Partial<Listing>) => Promise<void>;
  onStepChange?: (step: LandlordOnboardingStep) => void;
  onExitToDashboard?: () => void;
  onComplete: () => void;
}

const ONBOARDING_STEPS: LandlordOnboardingStep[] = [
  "profile",
  "property",
  "location",
  "details",
  "photos",
  "verification",
  "review",
  "notifications"
];

const PROPERTY_ONLY_STEPS: LandlordOnboardingStep[] = [
  "property",
  "location",
  "details",
  "photos",
  "verification",
  "review"
];

export const LandlordOnboardingFlow: React.FC<LandlordOnboardingFlowProps> = ({
  mode = "onboarding",
  initialStep,
  initialListing,
  myListings,
  addListing,
  updateListing,
  onStepChange,
  onExitToDashboard,
  onComplete
}) => {
  const { user, updateLandlordProfile, logout } = useAuth();
  const { schools, selectedSchool } = useSchool();

  const steps = mode === "property" ? PROPERTY_ONLY_STEPS : ONBOARDING_STEPS;
  const landlordId = user?.landlordProfile?.id || user?.id || "";

  // Determine the active listing being created/resumed
  const existingTargetListing = useMemo(() => {
    if (initialListing) return initialListing;
    if (mode === "onboarding" && myListings.length > 0) {
      return myListings.find((l) => l.status === "draft") || myListings[0];
    }
    return null;
  }, [initialListing, mode, myListings]);

  const [activeListing, setActiveListing] = useState<Listing | null>(existingTargetListing);

  useEffect(() => {
    if (existingTargetListing && !activeListing) {
      setActiveListing(existingTargetListing);
    }
  }, [existingTargetListing, activeListing]);

  const computeInitialStep = (): LandlordOnboardingStep => {
    if (initialStep && steps.includes(initialStep)) return initialStep;

    if (mode === "onboarding") {
      const lp = user?.landlordProfile;
      const profileDone = Boolean(lp?.profile_completed && lp?.phone?.trim());
      if (!profileDone) return "profile";

      if (!existingTargetListing) return "property";

      if (
        existingTargetListing.status === "draft" &&
        existingTargetListing.onboarding_step &&
        steps.includes(existingTargetListing.onboarding_step as LandlordOnboardingStep)
      ) {
        return existingTargetListing.onboarding_step as LandlordOnboardingStep;
      }

      if (existingTargetListing.status !== "draft" && !user?.onboarding_completed) {
        return "notifications";
      }

      return "property";
    }

    // mode === 'property'
    if (
      existingTargetListing?.status === "draft" &&
      existingTargetListing.onboarding_step &&
      PROPERTY_ONLY_STEPS.includes(existingTargetListing.onboarding_step as LandlordOnboardingStep)
    ) {
      return existingTargetListing.onboarding_step as LandlordOnboardingStep;
    }
    return "property";
  };

  const [currentStep, setCurrentStep] = useState<LandlordOnboardingStep>(computeInitialStep);

  useEffect(() => {
    onStepChange?.(currentStep);
  }, [currentStep, onStepChange]);

  if (!user) return null;

  const stepIndex = Math.max(0, steps.indexOf(currentStep));
  const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);
  const stepMeta = ONBOARDING_STEP_META[currentStep];

  const handleBack = () => {
    if (stepIndex > 0) {
      setCurrentStep(steps[stepIndex - 1]);
    } else if (mode === "property" && onExitToDashboard) {
      onExitToDashboard();
    }
  };

  // Step 4: Landlord Profile
  const handleSaveProfile = async (values: ProfileFormValues) => {
    await updateLandlordProfile({
      full_name: values.full_name,
      phone: values.phone,
      whatsapp_number: values.whatsapp_number || values.phone,
      relationship_type: values.relationship_type,
      business_name: values.business_name || null,
      owner_name: values.relationship_type === "agent" ? values.owner_name : null,
      authorisation_confirmed:
        values.relationship_type === "agent" ? values.authorisation_confirmed : true,
      profile_completed: true,
      declaration_agreed: true
    });
    setCurrentStep("property");
  };

  // Step 5: Create Property
  const handleSavePropertyBasics = async (
    title: string,
    accommodationType: AccommodationType
  ) => {
    if (activeListing) {
      await updateListing(activeListing.id, {
        title,
        accommodation_type: accommodationType,
        onboarding_step: "location"
      });
      setActiveListing((prev) =>
        prev
          ? {
              ...prev,
              title,
              accommodation_type: accommodationType,
              onboarding_step: "location"
            }
          : null
      );
    } else {
      const defaultSchool = selectedSchool || schools[0];
      const created = await addListing({
        landlord_id: landlordId,
        title,
        description: "",
        price_amount: 0,
        price_period: "per_year",
        accommodation_type: accommodationType,
        availability: "available",
        status: "draft",
        address: "",
        city: "",
        neighbourhood: "",
        available_rooms: 1,
        rules: "",
        onboarding_step: "location",
        latitude: defaultSchool?.campus_latitude ?? 6.867,
        longitude: defaultSchool?.campus_longitude ?? 7.411,
        photos: [],
        features: [],
        school_ids: defaultSchool ? [defaultSchool.id] : [],
        verification_documents: [],
        landlord: user.landlordProfile
      });
      setActiveListing(created);
    }
    setCurrentStep("location");
  };

  // Step 6: Property Location
  const handleSaveLocation = async (values: LocationFormValues) => {
    if (!activeListing) return;
    await updateListing(activeListing.id, {
      school_ids: values.school_ids,
      city: values.city,
      neighbourhood: values.neighbourhood,
      address: values.address,
      latitude: values.latitude,
      longitude: values.longitude,
      onboarding_step: "details"
    });
    setActiveListing((prev) =>
      prev
        ? {
            ...prev,
            ...values,
            onboarding_step: "details"
          }
        : null
    );
    setCurrentStep("details");
  };

  // Step 7: Accommodation Details
  const handleSaveDetails = async (values: DetailsFormValues) => {
    if (!activeListing) return;
    const features = values.feature_keys.map((key) => {
      const found = AMENITY_OPTIONS.find((a) => a.key === key);
      return {
        id: `feat-${key}`,
        listing_id: activeListing.id,
        feature_key: key,
        feature_label: found?.label || key
      };
    });

    await updateListing(activeListing.id, {
      description: values.description,
      accommodation_type: values.accommodation_type,
      price_amount: Number(values.price_amount),
      price_period: values.price_period,
      available_rooms: Number(values.available_rooms),
      features,
      rules: values.rules,
      availability: values.availability,
      onboarding_step: "photos"
    });
    setActiveListing((prev) =>
      prev
        ? {
            ...prev,
            description: values.description,
            accommodation_type: values.accommodation_type,
            price_amount: Number(values.price_amount),
            price_period: values.price_period,
            available_rooms: Number(values.available_rooms),
            features,
            rules: values.rules,
            availability: values.availability,
            onboarding_step: "photos"
          }
        : null
    );
    setCurrentStep("photos");
  };

  // Step 8: Property Photos
  const handleSavePhotos = async (photos: ListingPhoto[]) => {
    if (!activeListing) return;
    await updateListing(activeListing.id, {
      photos,
      onboarding_step: "verification"
    });
    setActiveListing((prev) =>
      prev ? { ...prev, photos, onboarding_step: "verification" } : null
    );
    setCurrentStep("verification");
  };

  // Step 9: Verification Docs
  const handleSaveVerification = async (docs: PropertyVerificationDocument[]) => {
    if (!activeListing) return;
    await updateListing(activeListing.id, {
      onboarding_step: "review"
    });
    setActiveListing((prev) =>
      prev ? { ...prev, verification_documents: docs, onboarding_step: "review" } : null
    );
    setCurrentStep("review");
  };

  // Step 10: Submit Property for Review
  const handleSubmitForReview = async () => {
    if (!activeListing) return;
    await updateListing(activeListing.id, {
      status: "pending_review",
      rejection_reason: null,
      onboarding_step: "done"
    });
    setActiveListing((prev) =>
      prev
        ? {
            ...prev,
            status: "pending_review",
            rejection_reason: null,
            onboarding_step: "done"
          }
        : null
    );
  };

  const handleContinueAfterSubmit = () => {
    if (mode === "onboarding") {
      setCurrentStep("notifications");
    } else {
      onComplete();
    }
  };

  // Step 11: Notification Preference
  const handleCompleteNotifications = async (status: NotificationStatus) => {
    await updateLandlordProfile({
      notification_status: status,
      onboarding_completed: true
    });
    onComplete();
  };

  const defaultSchool = selectedSchool || schools[0];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {(stepIndex > 0 || (mode === "property" && onExitToDashboard)) ? (
              <button
                type="button"
                onClick={handleBack}
                className="p-1.5 -ml-1.5 rounded-lg text-gray-600 hover:text-brand-charcoal hover:bg-gray-100 transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft size={18} />
              </button>
            ) : (
              <Wordmark size="sm" />
            )}
            <div>
              <p className="text-xs font-bold text-brand-charcoal">
                {stepMeta.title}
              </p>
              <p className="text-[11px] text-gray-500">
                Step {stepIndex + 1} of {steps.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {mode === "property" && onExitToDashboard ? (
              <button
                type="button"
                onClick={onExitToDashboard}
                className="text-xs font-semibold text-gray-500 hover:text-brand-charcoal px-2.5 py-1.5 rounded-lg hover:bg-gray-100"
              >
                Save &amp; exit
              </button>
            ) : (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-brand-charcoal px-2.5 py-1.5 rounded-lg hover:bg-gray-100"
              >
                <LogOut size={13} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-gray-100 w-full">
          <div
            className="h-full bg-brand-orange transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Step Card */}
      <main className="flex-1 w-full max-w-xl mx-auto p-4 sm:p-6 pb-16">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 sm:p-7">
          {currentStep === "profile" && (
            <StepProfile
              isGoogleUser={user.auth_provider === "google"}
              initialValues={{
                full_name: user.full_name || "",
                email: user.email || "",
                phone: user.landlordProfile?.phone || user.phone || "",
                whatsapp_number: user.landlordProfile?.whatsapp_number || "",
                relationship_type: user.landlordProfile?.relationship_type || "owner",
                business_name: user.landlordProfile?.business_name || "",
                owner_name: user.landlordProfile?.owner_name || "",
                authorisation_confirmed: Boolean(user.landlordProfile?.authorisation_confirmed)
              }}
              onSaveAndContinue={handleSaveProfile}
            />
          )}

          {currentStep === "property" && (
            <StepPropertyBasics
              isFirstProperty={mode === "onboarding"}
              initialTitle={activeListing?.title || ""}
              initialType={activeListing?.accommodation_type || "self_contain"}
              onSaveAndContinue={handleSavePropertyBasics}
            />
          )}

          {currentStep === "location" && activeListing && (
            <StepLocation
              schools={schools}
              initialValues={{
                school_ids:
                  activeListing.school_ids && activeListing.school_ids.length > 0
                    ? activeListing.school_ids
                    : defaultSchool
                    ? [defaultSchool.id]
                    : [],
                city: activeListing.city || "",
                neighbourhood: activeListing.neighbourhood || "",
                address: activeListing.address || "",
                latitude: activeListing.latitude || defaultSchool?.campus_latitude || 6.867,
                longitude: activeListing.longitude || defaultSchool?.campus_longitude || 7.411
              }}
              onSaveAndContinue={handleSaveLocation}
            />
          )}

          {currentStep === "details" && activeListing && (
            <StepDetails
              initialValues={{
                description: activeListing.description || "",
                accommodation_type: activeListing.accommodation_type || "self_contain",
                price_amount: activeListing.price_amount > 0 ? activeListing.price_amount : "",
                price_period: activeListing.price_period || "per_year",
                available_rooms: activeListing.available_rooms ?? 1,
                feature_keys: activeListing.features.map((f) => f.feature_key),
                rules: activeListing.rules || "",
                availability:
                  activeListing.availability === "unavailable" ? "unavailable" : "available"
              }}
              onSaveAndContinue={handleSaveDetails}
            />
          )}

          {currentStep === "photos" && activeListing && (
            <StepPhotos
              userId={user.id}
              listingId={activeListing.id}
              initialPhotos={activeListing.photos}
              onSaveAndContinue={handleSavePhotos}
            />
          )}

          {currentStep === "verification" && activeListing && (
            <StepVerification
              userId={user.id}
              landlordId={landlordId}
              listingId={activeListing.id}
              relationshipType={user.landlordProfile?.relationship_type || "owner"}
              initialDocs={activeListing.verification_documents || []}
              onSaveAndContinue={handleSaveVerification}
            />
          )}

          {currentStep === "review" && activeListing && (
            <StepReviewAndSubmit
              user={user}
              listing={activeListing}
              schools={schools}
              showProfileSection={mode === "onboarding"}
              onEditStep={(step) => setCurrentStep(step)}
              onSubmitForReview={handleSubmitForReview}
              onContinueAfterSubmit={handleContinueAfterSubmit}
            />
          )}

          {currentStep === "notifications" && (
            <StepNotifications onComplete={handleCompleteNotifications} />
          )}
        </div>
      </main>
    </div>
  );
};
