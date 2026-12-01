import {
  AccommodationType,
  LandlordOnboardingStep,
  PhotoCategory,
  PricePeriod,
  VerificationDocumentType
} from "../../../types/models";

export const ACCOMMODATION_TYPE_OPTIONS: { value: AccommodationType; label: string; hint: string }[] = [
  { value: "single_room", label: "Single Room", hint: "Private room with shared facilities" },
  { value: "self_contain", label: "Self Contain", hint: "Private room with en-suite bathroom & kitchenette" },
  { value: "one_bedroom", label: "1-Bedroom Flat", hint: "Separate bedroom, living area, kitchen & bath" },
  { value: "two_bedroom", label: "2-Bedroom Flat", hint: "Two bedrooms with shared living & kitchen" },
  { value: "shared_apartment", label: "Shared Apartment", hint: "Shared flat with individual bed spaces" }
];

export const PRICE_PERIOD_OPTIONS: { value: PricePeriod; label: string }[] = [
  { value: "per_year", label: "Per Year / Session" },
  { value: "per_semester", label: "Per Semester" },
  { value: "per_month", label: "Per Month" }
];

export const AMENITY_OPTIONS: { key: string; label: string }[] = [
  { key: "running_water", label: "Constant Borehole / Running Water" },
  { key: "prepaid_meter", label: "Individual Prepaid Meter" },
  { key: "gated_security", label: "Gated Compound & Security" },
  { key: "tiled_floor", label: "Tiled Floors" },
  { key: "balcony", label: "Private Balcony" },
  { key: "wardrobe", label: "Fitted Wardrobe" },
  { key: "fenced_compound", label: "Fenced Compound" },
  { key: "backup_power", label: "Solar / Generator Backup" },
  { key: "parking", label: "Parking Space" },
  { key: "wifi", label: "Internet / Wi-Fi Ready" }
];

export const PHOTO_CATEGORY_OPTIONS: { value: PhotoCategory; label: string }[] = [
  { value: "exterior", label: "Exterior" },
  { value: "room", label: "Room" },
  { value: "facilities", label: "Facilities" },
  { value: "other", label: "Other" }
];

export const VERIFICATION_DOC_TYPES: {
  type: VerificationDocumentType;
  title: string;
  reason: string;
  requiredFor: "all" | "agent" | "optional";
}[] = [
  {
    type: "government_id",
    title: "Valid Identification",
    reason: "Confirms your identity as the person responsible for this listing and student enquiries.",
    requiredFor: "all"
  },
  {
    type: "ownership_proof",
    title: "Proof of Ownership",
    reason: "Utility bill, deed, tenancy agreement, or property receipt showing you own the lodge.",
    requiredFor: "all"
  },
  {
    type: "management_authorisation",
    title: "Management Authorisation",
    reason: "Signed letter or agreement from the property owner authorising you to list and manage it.",
    requiredFor: "agent"
  },
  {
    type: "property_evidence",
    title: "Additional Property Evidence (Optional)",
    reason: "Any extra supporting document such as a lodge registration or caretaker letter.",
    requiredFor: "optional"
  }
];

export const ONBOARDING_STEP_META: Record<
  LandlordOnboardingStep,
  { title: string; shortLabel: string }
> = {
  profile: { title: "Landlord Profile", shortLabel: "Profile" },
  property: { title: "Create Property", shortLabel: "Property" },
  location: { title: "Property Location", shortLabel: "Location" },
  details: { title: "Accommodation Details", shortLabel: "Details" },
  photos: { title: "Property Photos", shortLabel: "Photos" },
  verification: { title: "Verification", shortLabel: "Verify" },
  review: { title: "Review & Submit", shortLabel: "Review" },
  notifications: { title: "Notifications", shortLabel: "Alerts" }
};
