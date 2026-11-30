import { useState, useEffect, useMemo, useCallback } from "react";
import { Listing, ListingStatus, AvailabilityStatus } from "../types/models";
import { INITIAL_LISTINGS } from "../lib/demoData";
import { useSchool } from "../context/SchoolContext";
import { useFilter } from "../context/FilterContext";
import { calculateDistanceMiles } from "../lib/mapUtils";
import { trackEvent } from "../lib/analytics";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

// Filter out any mock/sample listings from old development test runs
function purgeMockListings(items: Listing[]): Listing[] {
  if (!Array.isArray(items)) return [];
  return items.filter(
    (l) =>
      l &&
      l.id &&
      !l.id.startsWith("listing-unn-") &&
      !l.id.startsWith("listing-absu-") &&
      !l.id.startsWith("listing-mou-") &&
      !l.id.startsWith("mock-") &&
      !l.id.startsWith("demo-")
  );
}

export function useListings() {
  const { selectedSchool } = useSchool();
  const { filters } = useFilter();

  const [allListings, setAllListings] = useState<Listing[]>(() => {
    try {
      const saved = localStorage.getItem("lh_listings");
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleaned = purgeMockListings(parsed);
        localStorage.setItem("lh_listings", JSON.stringify(cleaned));
        return cleaned;
      }
    } catch {
      // ignore
    }
    return INITIAL_LISTINGS;
  });

  // If Supabase is connected, fetch real uploaded listings from PostgreSQL
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let isMounted = true;
    async function fetchRemoteListings() {
      try {
        const { data, error } = await supabase
          .from("listings")
          .select(`
            id,
            title,
            description,
            accommodation_type,
            price_amount,
            price_period,
            address,
            latitude,
            longitude,
            status,
            availability,
            views_count,
            contact_clicks_count,
            rejection_reason,
            landlord_id,
            created_at,
            updated_at,
            listing_photos (
              id,
              storage_path,
              display_order,
              is_cover
            ),
            listing_features (
              id,
              feature_key,
              is_custom,
              label
            ),
            listing_schools (
              school_id
            ),
            landlord_profiles:landlord_id (
              id,
              business_name,
              contact_phone,
              whatsapp_number,
              is_verified
            )
          `);

        if (error) {
          console.warn("[LodgeHere] Remote listings fetch error:", error.message);
          return;
        }

        if (data && isMounted) {
          const mapped: Listing[] = data.map((item: any) => ({
            id: item.id,
            landlord_id: item.landlord_id,
            title: item.title,
            description: item.description,
            accommodation_type: item.accommodation_type,
            price_amount: Number(item.price_amount),
            price_period: item.price_period,
            address: item.address,
            latitude: Number(item.latitude),
            longitude: Number(item.longitude),
            status: item.status,
            availability: item.availability,
            rejection_reason: item.rejection_reason || null,
            views_count: item.views_count || 0,
            contact_clicks_count: item.contact_clicks_count || 0,
            created_at: item.created_at,
            updated_at: item.updated_at,
            photos: (item.listing_photos || []).sort(
              (a: any, b: any) => (a.display_order || 0) - (b.display_order || 0)
            ),
            features: item.listing_features || [],
            school_ids: (item.listing_schools || []).map((s: any) => s.school_id),
            landlord: item.landlord_profiles
              ? {
                  id: item.landlord_profiles.id,
                  user_id: item.landlord_id,
                  business_name: item.landlord_profiles.business_name || null,
                  display_name: item.landlord_profiles.business_name || "Landlord",
                  phone: item.landlord_profiles.contact_phone,
                  whatsapp_number: item.landlord_profiles.whatsapp_number || null,
                  is_verified: Boolean(item.landlord_profiles.is_verified),
                  verification_status: item.landlord_profiles.is_verified ? "verified" : "unverified",
                  declaration_agreed: true
                }
              : undefined
          }));

          setAllListings((prev) => {
            const existingIds = new Set(mapped.map((m) => m.id));
            const localOnly = prev.filter(
              (p) =>
                !existingIds.has(p.id) &&
                !p.id.startsWith("listing-unn-") &&
                !p.id.startsWith("listing-absu-") &&
                !p.id.startsWith("listing-mou-")
            );
            const combined = [...mapped, ...localOnly];
            localStorage.setItem("lh_listings", JSON.stringify(combined));
            return combined;
          });
        }
      } catch (err) {
        console.warn("[LodgeHere] Could not reach Supabase listings:", err);
      }
    }

    fetchRemoteListings();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("lh_listings", JSON.stringify(allListings));
  }, [allListings]);

  // Compute listings with distance relative to selected school
  const listingsWithDistance = useMemo(() => {
    if (!selectedSchool) return [];

    return allListings.map((listing) => {
      const distance = calculateDistanceMiles(
        selectedSchool.campus_latitude,
        selectedSchool.campus_longitude,
        listing.latitude,
        listing.longitude
      );
      return {
        ...listing,
        distance_miles: distance
      };
    });
  }, [allListings, selectedSchool]);

  // Filtered listings for student discovery (published & available within radius)
  const discoveryListings = useMemo(() => {
    if (!selectedSchool) return [];

    return listingsWithDistance
      .filter((listing) => {
        if (listing.status !== "published" || listing.availability !== "available") {
          return false;
        }

        if (listing.distance_miles !== undefined && listing.distance_miles > filters.radiusMiles) {
          return false;
        }

        if (filters.searchQuery.trim().length > 0) {
          const query = filters.searchQuery.toLowerCase();
          const matchesTitle = listing.title.toLowerCase().includes(query);
          const matchesAddress = listing.address.toLowerCase().includes(query);
          const matchesDesc = listing.description.toLowerCase().includes(query);
          if (!matchesTitle && !matchesAddress && !matchesDesc) {
            return false;
          }
        }

        if (filters.minPrice !== undefined && listing.price_amount < filters.minPrice) {
          return false;
        }
        if (filters.maxPrice !== undefined && listing.price_amount > filters.maxPrice) {
          return false;
        }

        if (filters.accommodationType && filters.accommodationType !== "all") {
          if (listing.accommodation_type !== filters.accommodationType) {
            return false;
          }
        }

        if (filters.selectedFeatures.length > 0) {
          const listingFeatureKeys = listing.features.map((f) => f.feature_key);
          const hasAllFeatures = filters.selectedFeatures.every((f) =>
            listingFeatureKeys.includes(f)
          );
          if (!hasAllFeatures) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === "distance") {
          return (a.distance_miles || 0) - (b.distance_miles || 0);
        }
        if (filters.sortBy === "price_low") {
          return a.price_amount - b.price_amount;
        }
        if (filters.sortBy === "price_high") {
          return b.price_amount - a.price_amount;
        }
        return 0;
      });
  }, [listingsWithDistance, selectedSchool, filters]);

  // Action: Add new listing (Landlord submission)
  const addListing = useCallback(
    (
      newListing: Omit<
        Listing,
        "id" | "created_at" | "updated_at" | "views_count" | "contact_clicks_count"
      >
    ) => {
      const listing: Listing = {
        ...newListing,
        id: "listing-" + Math.random().toString(36).substr(2, 9),
        views_count: 0,
        contact_clicks_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setAllListings((prev) => [listing, ...prev]);
      trackEvent("listing_submitted", { listing_id: listing.id, title: listing.title });
      return listing;
    },
    []
  );

  // Action: Update listing
  const updateListing = useCallback((id: string, updates: Partial<Listing>) => {
    setAllListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updates, updated_at: new Date().toISOString() } : l))
    );
  }, []);

  // Action: Update status (Admin approval/rejection/pause)
  const updateListingStatus = useCallback(
    (id: string, status: ListingStatus, rejectionReason?: string) => {
      setAllListings((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                status,
                rejection_reason: rejectionReason || null,
                updated_at: new Date().toISOString()
              }
            : l
        )
      );
      if (status === "published") trackEvent("listing_approved", { listing_id: id });
      if (status === "rejected")
        trackEvent("listing_rejected", { listing_id: id, reason: rejectionReason });
    },
    []
  );

  // Action: Update availability
  const updateAvailability = useCallback((id: string, availability: AvailabilityStatus) => {
    setAllListings((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, availability, updated_at: new Date().toISOString() } : l
      )
    );
  }, []);

  // Action: Increment view count
  const recordView = useCallback((id: string) => {
    setAllListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, views_count: l.views_count + 1 } : l))
    );
  }, []);

  // Action: Delete listing
  const deleteListing = useCallback((id: string) => {
    setAllListings((prev) => prev.filter((l) => l.id !== id));
  }, []);

  return {
    allListings,
    discoveryListings,
    addListing,
    updateListing,
    updateListingStatus,
    updateAvailability,
    recordView,
    deleteListing
  };
}
